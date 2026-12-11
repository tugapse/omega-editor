import {
  Component,
  Input,
  ChangeDetectionStrategy,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MovableDirective } from '@editor/directives/moveable.directive';
import { Icon } from 'src/app/components/icon/icon';
import { compactCount, SceneStats } from '@editor/scene/scene-stats';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.engine_stats');

export interface EngineStats {
  fps: number;
  frameTimeMs: number;
  updateTimeMs: number;
  renderTimeMs: number;
  /** The editor's own work each frame: grid, gizmos, picking, terrain tools. */
  editorTimeMs: number;
  /** What the GPU spent on a frame (timer queries); null where the browser has none. */
  gpuTimeMs: number | null;
  browserTimeMs: number;
  /** What is in the scene (counted with the averages, once a second). */
  scene?: SceneStats;
}

@Component({
  selector: 'editor-engine-stats',
  imports: [CommonModule, MovableDirective, Icon],
  templateUrl: './engine-stats.html',
  styleUrl: './engine-stats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EngineStatsComponent {
  protected readonly tr = tr;

  @Input() stats: EngineStats | null = null;
  @Output() closeRequested = new EventEmitter<void>();
  readonly compact = compactCount;
}
