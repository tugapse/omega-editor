import { CommonModule } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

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
