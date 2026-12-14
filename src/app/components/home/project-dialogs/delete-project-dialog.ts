import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectResponse } from '../../../api/models/omega-api.models';
import { HomeService } from '../home.service';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('app.home.project_dialogs.delete_project_dialog');

/**
 * Deleting a project is for good: the name has to be typed to confirm.
 * @component
 * @description A dialog component responsible for prompting the user to confirm the deletion of a project.
 * It requires the project name to be typed into an input field to prevent accidental deletion.
 */
@Component({
  selector: 'app-delete-project-dialog',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="backdrop" (mousedown)="close()">
      <form class="dialog" role="alertdialog" aria-labelledby="dp-title" (mousedown)="$event.stopPropagation()" (ngSubmit)="confirm()" (keydown.escape)="close()">
        <header>
          <h3 id="dp-title" class="danger"><i class="fa-solid fa-trash"></i> {{ tr('title.delete_project_question', { name: project().name }) }}</h3>
          <button type="button" class="icon" [title]="tr('title.close_button_tooltip')" (click)="close()"><i class="fa-solid fa-xmark"></i></button>
        </header>
        <div class="body">
          <p>{{ tr('info.deletion_warning_part1') }} <b>{{ tr('info.deletion_warning_part2') }}</b>{{ tr('info.deletion_warning_part3') }}</p>
          <label class="field">
            <span>{{ tr('label.type_prompt') }} <b>{{ project().name }}</b> {{ tr('label.confirmation_prompt') }}</span>
            <input #confirmInput name="typed" [ngModel]="typed()" (ngModelChange)="typed.set($event)" autocomplete="off" />
          </label>
        </div>
        <footer>
          <span class="spacer"></span>
          <button type="button" class="btn secondary" (click)="close()">{{ tr('button.cancel') }}</button>
          <button type="submit" class="btn danger" [disabled]="!matches() || busy()">{{ busy() ? tr('status.deleting') : tr('button.delete_project') }}</button>
        </footer>
      </form>
    </div>
  `,
  styleUrl: './home-dialogs.scss',
})
export class DeleteProjectDialog implements AfterViewInit {
  protected readonly tr = tr;

  private home = inject(HomeService);
  /**
   * @input project - The project object to be deleted.
   */
  readonly project = input.required<ProjectResponse>();
  /**
   * @output deleted - Emitted when the project deletion is successfully confirmed and executed.
   */
  readonly deleted = output<void>();
  /**
   * @output closed - Emitted when the dialog is closed without confirming deletion (e.g., by clicking cancel or escape).
   */
  readonly closed = output<void>();
  @ViewChild('confirmInput') confirmInput?: ElementRef<HTMLInputElement>;

  /**
   * @signal typed - Holds the text typed by the user for confirmation.
   */
  readonly typed = signal('');
  /**
   * @signal busy - Indicates whether the deletion process is currently in progress.
   */
  readonly busy = signal(false);

  /**
   * @method ngAfterViewInit
   * @description Executes after the component's view has been initialized. Focuses the confirmation input field.
   */
  ngAfterViewInit(): void {
    setTimeout(() => this.confirmInput?.nativeElement.focus());
  }

  /**
   * @method matches
   * @description Checks if the text typed by the user matches the project name exactly (case-insensitive trimming).
   * @returns {boolean} True if the typed value matches the project name, false otherwise.
   */
  matches(): boolean {
    return this.typed().trim() === this.project().name.trim();
  }

  /**
   * @method confirm
   * @description Attempts to delete the project after verifying the user's input.
   * @returns {Promise<void>} A promise that resolves when the deletion attempt is complete.
   */
  async confirm(): Promise<void> {
    if (!this.matches() || this.busy()) return;
    this.busy.set(true);
    const ok = await this.home.remove(this.project());
    this.busy.set(false);
    if (ok) this.deleted.emit();
  }

  /**
   * @method close
   * @description Closes the dialog and emits the closed event, provided no deletion is currently in progress.
   */
  close(): void {
    if (!this.busy()) this.closed.emit();
  }
}