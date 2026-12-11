import { Component, ChangeDetectionStrategy } from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.modal');

@Component({
  selector: 'app-modal',
  imports: [],
  templateUrl: './modal.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './modal.scss'
})
export class Modal {
    protected readonly tr = tr;

}
