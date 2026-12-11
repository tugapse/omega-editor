import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../api/services/auth.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.register');

/** Username and password rules; keep in sync with the API's AuthController (register). */
export const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;
export const PASSWORD_MIN = 6;
export const PASSWORD_MAX = 72;

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ReactiveFormsModule, RouterModule]
})
export class RegisterComponent {
  protected readonly tr = tr;

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly rules = { USERNAME_MIN, USERNAME_MAX, PASSWORD_MIN, PASSWORD_MAX };

  registerForm: FormGroup;
  registerError = signal<string[]>([]);
  registerSuccess = signal<string | null>(null);
  submitting = signal(false);

  constructor() {
    this.registerForm = this.fb.group({
      username: ['', [
        Validators.required,
        Validators.minLength(USERNAME_MIN),
        Validators.maxLength(USERNAME_MAX),
        Validators.pattern(USERNAME_PATTERN),
      ]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(PASSWORD_MIN),
        Validators.maxLength(PASSWORD_MAX),
      ]],
    });
  }

  /** True when a field is invalid and the user has already interacted with it. */
  showError(field: string): boolean {
    const control = this.registerForm.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  register() {
    if (this.registerForm.invalid || this.submitting()) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.registerError.set([]);
    this.submitting.set(true);

    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.submitting.set(false);
        this.registerSuccess.set(tr('status.registration_successful'));
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.registerError.set(this.extractErrors(err));
      },
    });
  }

  /**
   * Turns an API error into readable messages. Handles validation errors
   * ({ errors: { Field: [msg] } }), { detail } / { message } bodies
   * and an unreachable API.
   */
  private extractErrors(err: HttpErrorResponse): string[] {
    if (err.status === 0) {
      return [tr('error.api_unreachable')];
    }
    const body = err.error;
    if (body?.errors && typeof body.errors === 'object') {
      const messages = Object.values(body.errors).flat().map(String);
      if (messages.length) return messages;
    }
    if (typeof body?.detail === 'string') return [body.detail];
    if (typeof body?.message === 'string') return [body.message];
    if (typeof body?.title === 'string') return [body.title];
    return [tr('error.registration_failed', { status: err.status })];
  }
}
