import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { scoped } from '../../../../i18n/i18n';
import { AnimationSession } from '../../animation-session.service';
import { PoseTools } from '../../pose/pose-tools.service';

const tr = scoped('editor.animation.panel.pose_bar');

/** Posing a character: its bones on the scene, and what is done to a whole pose. */
@Component({
  selector: 'editor-pose-bar',
  templateUrl: './pose-bar.html',
  styleUrl: '../animation-toolbar/animation-toolbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PoseBar {
  protected readonly tr = tr;
  protected readonly session = inject(AnimationSession);
  protected readonly tools = inject(PoseTools);
}
