import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { scoped } from '../../../i18n/i18n';
import { AnimationSession } from '../animation-session.service';
import { AnimationTimeline } from './animation-timeline/animation-timeline';
import { AnimationToolbar } from './animation-toolbar/animation-toolbar';
import { PoseBar } from './pose-bar/pose-bar';

const tr = scoped('editor.animation.panel.animation_panel');

/** The bottom panel's Animation tab: makes and edits the clips of the selected entity. */
@Component({
  selector: 'editor-animation-panel',
  imports: [AnimationToolbar, AnimationTimeline, PoseBar],
  templateUrl: './animation-panel.html',
  styleUrl: './animation-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { tabindex: '0', '(keydown)': 'onKey($event)' },
})
export class AnimationPanel implements OnInit, OnDestroy {
  protected readonly tr = tr;
  protected readonly session = inject(AnimationSession);

  ngOnInit(): void {
    this.session.activate();
  }

  ngOnDestroy(): void {
    this.session.deactivate();
  }

  protected onKey(event: KeyboardEvent): void {
    if ((event.target as Element).closest('input, select') || event.altKey || !this.session.clip()) return;
    const action = this.actionOf(event);
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  }

  private actionOf(event: KeyboardEvent): (() => void) | null {
    const s = this.session, key = event.key.toLowerCase();
    if (event.ctrlKey || event.metaKey) {
      if (key === 'z') return () => (event.shiftKey ? s.redo() : s.undo());
      if (key === 'y') return () => s.redo();
      if (key === 'c') return () => s.copy();
      if (key === 'v') return () => s.paste();
      return null;
    }
    const frame = 1 / (s.clip()?.fps ?? 60);
    switch (key) {
      case ' ': return event.shiftKey ? null : () => s.togglePlay();
      case 'k': return () => s.addKeys();
      case 'delete': return () => s.removeSelected();
      case 'home': return () => s.seek(0);
      case 'end': return () => s.seek(s.clip()!.duration);
      case 'arrowleft': return () => (event.shiftKey ? s.seekKey(-1) : s.seek(s.playhead.at - frame));
      case 'arrowright': return () => (event.shiftKey ? s.seekKey(1) : s.seek(s.playhead.at + frame));
    }
    return null;
  }
}
