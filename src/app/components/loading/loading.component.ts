import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.loading');

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [],
  templateUrl: './loading.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./loading.component.scss'],
})
export class LoadingOverlayComponent {
  visible = input.required<boolean>();
  message = input<string>(tr('status.loading_message'));
}
