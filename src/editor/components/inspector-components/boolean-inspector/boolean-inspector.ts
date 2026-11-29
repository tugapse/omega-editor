import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { Toggle } from "src/app/components/toggle/toggle";

@Component({
  selector: 'app-boolean-inspector',
  imports: [Toggle],
  templateUrl: './boolean-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './boolean-inspector.scss'
})
export class BooleanInspector {

  @Input() active: boolean = false;
  @Input() label: string = "";
  @Output() change: EventEmitter<boolean> = new EventEmitter();
}
