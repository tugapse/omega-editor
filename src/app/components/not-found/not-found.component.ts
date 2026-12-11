import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BackgroundVisualizationComponent } from "../background-visualization/background-visualization.component";
import { scoped } from '../../../i18n/i18n';

const tr = scoped('app.not_found');

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, BackgroundVisualizationComponent],
  templateUrl: './not-found.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./not-found.component.scss'],
})
export class NotFoundComponent {
  protected readonly tr = tr;

  constructor() {}
}