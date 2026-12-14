import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BackgroundVisualizationComponent } from "../background-visualization/background-visualization.component";
import { scoped } from '../../../i18n/i18n';

/**
 * @description Translation scope for application-level messages.
 * @type {string}
 */
const tr = scoped('app.not_found');

/**
 * @component
 * @description Component displayed when a requested route is not found (404 page).
 * @event ChangeDetectionStrategy.Eager is used for immediate updates.
 * @selector app-not-found
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, BackgroundVisualizationComponent],
  templateUrl: './not-found.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./not-found.component.scss'],
})
export class NotFoundComponent {
  /**
   * @description The translated string for the "Not Found" message.
   * @readonly
   */
  protected readonly tr = tr;

  /**
   * @constructor
   * Initializes the NotFoundComponent.
   */
  constructor() {}
}