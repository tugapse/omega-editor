import { NgComponentOutlet } from '@angular/common';
import { Component, HostListener, Input, Type, ChangeDetectionStrategy } from '@angular/core';
import { MovableDirective } from '@editor/directives/moveable.directive';
import { WindowService } from '@editor/services/window.service';
import { Icon } from 'src/app/components/icon/icon';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.window');

@Component({
  selector: 'editor-window',
  imports: [MovableDirective, Icon, NgComponentOutlet],
  templateUrl: './window.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './window.scss',
})
export class AssetExplorerWindow {
  protected readonly tr = tr;

  @Input() windowId!: string;
  @Input() windowtitle = '';
  @Input() windowIconName = '';
  @Input() windowFooter = '';
  @Input() childComponentType!: Type<any>;
  @Input() childInputs?: Record<string, unknown>;
  @Input() isActive = false;
  @Input() isMaximized = false;
  /** Stacking order from WindowService; set on the positioned box so it takes effect. */
  @Input() zIndex?: number;

  constructor(private windowService: WindowService) {}

  @HostListener('mousedown')
  onWindowClick() {
    this.windowService.focus(this.windowId);
  }
  closeWindow() {
    this.windowService.close(this.windowId);
  }
}
