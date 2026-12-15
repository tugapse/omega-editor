import { CommonModule } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

/**
 * @description Component representing an icon display element.
 * @param {string} iconName - The name identifier for the icon (e.g., 'fa-file-invoice-dollar').
 * @param {number} iconSize - The desired size of the icon in pixels.
 * @param {boolean} isButton - Flag indicating if the icon should be rendered as a clickable button.
 * @param {boolean} isSelected - Flag indicating if the icon is currently selected.
 */
@Component({
  selector: 'app-icon',
  imports: [CommonModule],
  templateUrl: './icon.html',
  styleUrl: './icon.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class Icon {
  @Input() iconName: string = 'fa-file-invoice-dollar';
  @Input() iconSize: number = 12;
  @Input() isButton = false;
  @Input() isSelected = false;
}