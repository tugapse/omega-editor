import { Component, ChangeDetectionStrategy } from '@angular/core';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.modal');

/**
 * @description Component responsible for rendering a modal dialog overlay.
 * @component
 */
@Component({
  selector: 'app-modal',
  imports: [],
  templateUrl: './modal.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './modal.scss'
})
export class Modal {
    /**
     * @description Translation object scoped to 'app.modal' for internationalization.
     * @readonly
     */
    protected readonly tr = tr;

}