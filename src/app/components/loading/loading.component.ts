import { Component, input, ChangeDetectionStrategy } from '@angular/core';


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
  message = input<string>('Loading Workspace Environment...');
}
