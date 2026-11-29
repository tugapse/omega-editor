import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-toggle',
  imports: [],
  templateUrl: './toggle.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './toggle.scss'
})
export class Toggle {
  @Output() change = new EventEmitter<boolean>();
  @Input() active = false;
}
