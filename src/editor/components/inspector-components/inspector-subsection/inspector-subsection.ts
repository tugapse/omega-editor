import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** Lightweight collapsible sub-section used inside inspector panels. */
@Component({
  selector: 'editor-inspector-subsection',
  templateUrl: './inspector-subsection.html',
  styleUrl: './inspector-subsection.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InspectorSubsection {
  @Input() title = '';
  @Input() folded = false;
  @Input() dirty = false;
  @Input() dirtyTitle = '';
  @Output() foldedChange = new EventEmitter<boolean>();

  toggle(): void {
    this.foldedChange.emit(!this.folded);
  }
}
