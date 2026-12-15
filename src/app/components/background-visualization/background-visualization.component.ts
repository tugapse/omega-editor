import { Component, Input, ChangeDetectionStrategy } from '@angular/core';


/**
 * @description Component responsible for displaying a dynamic background visualization.
 * This component accepts status text and a flag to control the visibility of star effects.
 */
@Component({
  selector: 'app-background-visualization',
  standalone: true,
  imports: [],
  templateUrl: './background-visualization.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./background-visualization.component.scss']
})
export class BackgroundVisualizationComponent {
  /**
   * @description The primary status message displayed in the visualization.
   * @type {string}
   */
  @Input() statusText: string = 'SYSTEM STANDBY // AWAITING INPUT...';
  /**
   * @description Determines whether the star visualization effect should be active.
   * @type {boolean}
   */
  @Input() showStars: boolean = true;
}