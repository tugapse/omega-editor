import {
  Component,
  Input,
  ChangeDetectionStrategy,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MovableDirective } from '@editor/shared/directives/moveable.directive';
import { Icon } from 'src/app/components/icon/icon';
import { SceneStats, SceneStatistics } from '@editor/scene/scene-statistics';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.engine_stats');

/** The engine's kinds of draws (RenderPipeline.stats). */
const DRAWN_LABELS: Record<string, string> = {
  ground: 'label.drawn_ground', plants: 'label.drawn_plants', grass: 'label.drawn_grass', rocks: 'label.drawn_rocks',
  pebbles: 'label.drawn_pebbles', water: 'label.drawn_water', text: 'label.drawn_text', ui: 'label.drawn_ui', objects: 'label.drawn_objects', shadows: 'label.drawn_shadows', reflections: 'label.drawn_reflections',
};

/**
 * @interface EngineStats
 * @description Defines the structure for statistics related to the editor's engine performance.
 */
export interface EngineStats {
  /** The Frames Per Second rate. */
  fps: number;
  /** The time taken for a single frame in milliseconds. */
  frameTimeMs: number;
  /** The time spent updating logic within the frame in milliseconds. */
  updateTimeMs: number;
  /** The time spent rendering within the frame in milliseconds. */
  renderTimeMs: number;
  /** The editor's own work each frame: grid, gizmos, picking, terrain tools. */
  editorTimeMs: number;
  /** What the GPU spent on a frame (timer queries); null where the browser has none. */
  gpuTimeMs: number | null;
  /** The time spent in the browser environment for the frame. */
  browserTimeMs: number;
  /** What is in the scene (counted with the averages, once a second). */
  scene?: SceneStats;
}

/**
 * @component EngineStatsComponent
 * @description A component responsible for displaying real-time performance statistics of the editor engine.
 * It receives performance data via an input and emits a close event when requested.
 */
@Component({
  selector: 'editor-engine-stats',
  imports: [CommonModule, MovableDirective, Icon],
  templateUrl: './engine-stats.html',
  styleUrl: './engine-stats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EngineStatsComponent {
  /** Translation object scoped for engine statistics. */
  protected readonly tr = tr;

  /**
   * @input stats
   * @description The performance statistics object to display.
   */
  @Input() stats: EngineStats | null = null;
  /**
   * @output closeRequested
   * @description Emitted when the user requests the statistics panel to close.
   */
  @Output() closeRequested = new EventEmitter<void>();
  /**
   * @readonly compact
   * @description A function reference to compact the scene count.
   */
  readonly compact = SceneStatistics.compact;

  /** The name of a kind of draws the engine counts; a script's own kind as it calls it. */
  drawnLabel(kind: string): string {
    const key = DRAWN_LABELS[kind];
    return key ? tr(key) : kind;
  }
}
