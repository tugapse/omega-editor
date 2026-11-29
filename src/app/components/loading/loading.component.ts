import { Component, input } from '@angular/core';


@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [],
  templateUrl: './loading.component.html',
  styleUrls: ['./loading.component.scss'],
})
export class LoadingOverlayComponent {
  visible = input.required<boolean>();
  message = input<string>('Loading Workspace Environment...');
}
