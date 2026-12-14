import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.loading');

/**
 * @description A component overlay used to display loading indicators to the user.
 * It accepts a boolean to control visibility and an optional message string.
 */
@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [],
  templateUrl: './loading.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./loading.component.scss'],
})
export class LoadingOverlayComponent {
  /**
   * @description Determines if the loading overlay should be visible.
   * @param visible - True if the overlay should be shown, false otherwise.
   */
  visible = input.required<boolean>();
  /**
   * @description The message to display while the component is loading.
   * Defaults to the translated loading message if not provided.
   * @param message - The status message string.
   */
  message = input<string>(tr('status.loading_message'));
}