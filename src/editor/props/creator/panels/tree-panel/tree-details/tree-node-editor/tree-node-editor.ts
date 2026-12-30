import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CurveEditor, CurvePoint } from '@editor/shared/curve-editor/curve-editor';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { TreeNode } from '@editor/props/prop-types';
import { tr } from '../../../../prop-creator.utils';

/** A slider of a function: which field, its range and how its value reads. */
interface NodeSlider {
  key: string;
  min: number;
  max: number;
  step: number;
  /** "percent", "degrees" or a number of decimals. */
  format: 'percent' | 'degrees' | number;
  /** Only while the crown has a shape. */
  shaped?: true;
}

/** The sliders of each kind of function, in the order they show. */
const SLIDERS: Record<TreeNode['kind'], NodeSlider[]> = {
  trunk: [
    { key: 'radius', min: 0.005, max: 0.12, step: 0.001, format: 3 },
    { key: 'randomness', min: 0, max: 1, step: 0.01, format: 'percent' },
    { key: 'upAttraction', min: 0, max: 1, step: 0.01, format: 'percent' },
    { key: 'flare', min: 0, max: 2, step: 0.05, format: 'percent' },
    { key: 'rootHeight', min: 0, max: 0.4, step: 0.01, format: 'percent' },
    { key: 'flareCount', min: 0, max: 12, step: 1, format: 0 },
    { key: 'fork', min: 0, max: 5, step: 1, format: 0, shaped: true },
    { key: 'forkHeight', min: 0.05, max: 0.9, step: 0.01, format: 'percent', shaped: true },
    { key: 'forkSpread', min: 0, max: 80, step: 1, format: 'degrees', shaped: true },
  ],
  branch: [
    { key: 'count', min: 0, max: 120, step: 1, format: 0 },
    { key: 'start', min: 0, max: 1, step: 0.01, format: 'percent' },
    { key: 'end', min: 0, max: 1, step: 0.01, format: 'percent' },
    { key: 'length', min: 0.02, max: 1.5, step: 0.01, format: 'percent' },
    { key: 'angle', min: 0, max: 150, step: 1, format: 'degrees' },
    { key: 'radius', min: 0.05, max: 1, step: 0.01, format: 'percent' },
    { key: 'randomness', min: 0, max: 1, step: 0.01, format: 'percent' },
    { key: 'gravity', min: -1, max: 2, step: 0.01, format: 2 },
    { key: 'spin', min: 0, max: 360, step: 0.5, format: 'degrees' },
    { key: 'flatness', min: 0, max: 1, step: 0.01, format: 'percent', shaped: true },
  ],
  leaf: [
    { key: 'count', min: 0, max: 60, step: 1, format: 0 },
    { key: 'start', min: 0, max: 1, step: 0.01, format: 'percent' },
    { key: 'size', min: 0.005, max: 0.5, step: 0.005, format: 3 },
  ],
};

/** The settings of one function of a tree's stack. */
@Component({
  selector: 'editor-prop-tree-node-editor',
  imports: [InpectorTogglePanel, RangeFillDirective, CurveEditor],
  templateUrl: './tree-node-editor.html',
  styleUrl: '../../../panels.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeNodeEditor {
  protected readonly tr = tr;
  readonly node = input.required<TreeNode>();
  /** The tree's crown has a shape to fill. */
  readonly shaped = input(false);
  readonly changed = output<TreeNode>();

  protected readonly sliders = computed(() => SLIDERS[this.node().kind].filter((s) => this.shaped() || !s.shaped));

  protected value(key: string): number {
    return (this.node() as unknown as Record<string, number>)[key];
  }

  protected label(key: string): string {
    return tr(`label.tree_${TreeNodeEditor.snake(key)}`);
  }

  protected hint(key: string): string {
    return tr(`title.tree_${TreeNodeEditor.snake(key)}`);
  }

  protected shown(s: NodeSlider): string {
    const v = this.value(s.key);
    if (s.format === 'percent') return `${Math.round(v * 100)}%`;
    if (s.format === 'degrees') return `${Math.round(v)}°`;
    return v.toFixed(s.format);
  }

  protected set(key: string, e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.changed.emit({ ...this.node(), [key]: v } as TreeNode);
  }

  protected setCurve(key: 'radiusCurve' | 'lengthCurve', points: CurvePoint[]): void {
    this.changed.emit({ ...this.node(), [key]: points } as TreeNode);
  }

  protected title(): string {
    return tr(`label.node_${this.node().kind}`);
  }

  private static snake(key: string): string {
    return key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
  }
}

