import { Component, inject, signal, ChangeDetectionStrategy } from "@angular/core";

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { finalize } from "rxjs";
import { AuthService } from "../../api/services/auth.service";
import { BackgroundVisualizationComponent } from "../background-visualization/background-visualization.component";
import { LoadingService } from "src/app/services/loading.service";
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.login');

/**
 * Component responsible for handling user authentication via the login form.
 * @component
 */
@Component({
  selector: "app-login",
  templateUrl: "./login.html",
  styleUrls: ["./login.scss"],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    ReactiveFormsModule,
    RouterModule,
    BackgroundVisualizationComponent
  ],
})
export class LoginComponent {
  protected readonly tr = tr;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly loadingService = inject(LoadingService);

  /**
   * @property {FormGroup} loginForm - The reactive form group used for collecting login credentials.
   */
  public loginForm: FormGroup;
  /**
   * @property {Signal<string | null>} loginError - A signal holding any error message encountered during login.
   */
  public loginError = signal<string | null>(null);

  /**
   * Initializes the LoginComponent by setting up the login form structure.
   */
  constructor() {
    this.loginForm = this.fb.group({
      username: ["", [Validators.required]],
      password: ["", Validators.required],
    });
  }

  /**
   * Submits the login form.
   * If valid, attempts to authenticate the user and redirects to the editor upon success.
   * Displays an error message if the authentication fails.
   * @returns {void}
   */
  public login(): void {
    if (this.loginForm.valid) {
      this.loadingService.show("Authenticating...");
      // Signed in or not: the page that comes next has a loading state of its own.
      this.authService.login(this.loginForm.value).pipe(finalize(() => this.loadingService.hide())).subscribe({
        next: () => {
          this.loginError.set(null);
          const returnUrl = this.route.snapshot.queryParamMap.get("returnUrl");
          if (returnUrl && returnUrl.startsWith("/") && !returnUrl.startsWith("//")) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.router.navigate(["/home"]);
          }
        },
        error: (err: any) => {
          this.loginError.set(err.error?.message || tr('error.login_failed'));
        },
      });
    }
  }
}