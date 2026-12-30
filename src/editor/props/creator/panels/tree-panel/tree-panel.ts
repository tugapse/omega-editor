import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { MAX_TREE_NODES } from '@editor/props/prop-document-file';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
import { BARK_KINDS, BarkKind, DEFAULT_LEAVES, DEFAULT_TWIGS, TREE_LEAF_SHAPES, TreeLeafShape, TreeNode, TreeRecipe } from '@editor/props/prop-types';
import { tr } from '../../prop-creator.utils';
import { CrownPanel } from './crown-panel/crown-panel';
import { FoliagePanel } from './foliage-panel/foliage-panel';
import { TreeNodeEditor } from './tree-node-editor/tree-node-editor';

type TreeColour = 'barkColor' | 'barkDark' | 'leafColor' | 'leafColor2';

/**
 * The tree generator: its functions as a stack (trunk, then branches grown on
 * the function before, then leaves), the chosen one's settings, the leaf
 * shape and the colours.
 */
@Component({
  selector: 'editor-prop-tree-panel',
  imports: [ColorFieldDirective, RangeFillDirective, InpectorTogglePanel, TreeNodeEditor, CrownPanel, FoliagePanel],
  templateUrl: './tree-panel.html',
  styleUrls: ['../panels.scss', './tree-panel.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreePanel {
  protected readonly tr = tr;
  protected readonly presets = TREE_PRESETS;
  protected readonly leafShapes = TREE_LEAF_SHAPES;
  protected readonly barkKinds = BARK_KINDS;
  readonly recipe = input.required<TreeRecipe>();
  /** The prop's texture as it is, to show its leaves. */
  readonly texture = input<ImageData | null>(null);
  /** The leaves come from a project image, not from the recipe. */
  readonly leavesGiven = input(false);
  readonly changed = output<Partial<TreeRecipe>>();
  /** Another tree to start from. */
  readonly started = output<TreeRecipe>();

  private readonly picked = signal(0);
  /** The chosen function, kept inside the stack. */
  protected readonly selected = computed(() => Math.min(this.picked(), this.recipe().nodes.length - 1));
  protected readonly node = computed(() => this.recipe().nodes[this.selected()] ?? null);
  protected readonly full = computed(() => this.recipe().nodes.length >= MAX_TREE_NODES);

  protected select(i: number): void {
    this.picked.set(i);
  }

  protected nodeLabel(node: TreeNode): string {
    return tr(`label.node_${node.kind}`);
  }

  /** Adds a function after the chosen one and chooses it. */
  protected add(kind: 'branch' | 'leaf'): void {
    if (this.full()) return;
    const at = this.selected() + 1;
    const node: TreeNode = kind === 'branch' ? structuredClone(DEFAULT_TWIGS) : { ...DEFAULT_LEAVES };
    const nodes = [...this.recipe().nodes];
    nodes.splice(at, 0, node);
    this.changed.emit({ nodes });
    this.picked.set(at);
  }

  protected remove(i: number, e: Event): void {
    e.stopPropagation();
    if (i === 0) return;
    this.changed.emit({ nodes: this.recipe().nodes.filter((_, k) => k !== i) });
    if (this.picked() >= i) this.picked.set(Math.max(0, this.picked() - 1));
  }

  protected setNode(node: TreeNode): void {
    const nodes = [...this.recipe().nodes];
    nodes[this.selected()] = node;
    this.changed.emit({ nodes });
  }

  protected applyPreset(e: Event): void {
    const select = e.target as HTMLSelectElement;
    const preset = this.presets[Number(select.value)];
    select.value = '';
    if (!preset) return;
    this.started.emit(structuredClone(preset.recipe));
    this.picked.set(0);
  }

  protected presetLabel(id: string): string {
    return tr(`label.tree_preset_${id}`);
  }

  protected setShape(e: Event): void {
    this.changed.emit({ leafShape: (e.target as HTMLSelectElement).value as TreeLeafShape });
  }

  protected setHeight(e: Event): void {
    const field = e.target as HTMLInputElement, metres = field.valueAsNumber;
    if (Number.isFinite(metres)) this.changed.emit({ height: Math.min(Math.max(metres, 0.3), 60) });
    else field.value = String(this.recipe().height);
  }

  protected barkName(kind: BarkKind): string {
    return tr(`label.bark_kind_${kind}`);
  }

  protected setBarkKind(e: Event): void {
    this.changed.emit({ barkKind: (e.target as HTMLSelectElement).value as BarkKind });
  }

  protected setBark(key: 'barkRepeat' | 'barkStretch', e: Event): void {
    const v = Number((e.target as HTMLInputElement).value);
    if (Number.isFinite(v)) this.changed.emit({ [key]: v });
  }

  protected setColour(key: TreeColour, e: Event): void {
    this.changed.emit({ [key]: (e.target as HTMLInputElement).value });
  }
}
