import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CaveMode, MAX_CAVE_RADIUS, TerrainEditBehaviour } from '@editor/behaviours/scene-editor/terrain-edit.behaviour';
import {
  CaveDraftNode, CaveNodeKind, caveRoofOpens, draftToCave, emptyCaveDraft,
  removeCaveNode, setCaveNodeKind,
} from 'omega-game-engine';
import { TerrainInspectorStateService } from '../../terrain-inspector.state';
import { tr } from '../../terrain-inspector.utils';
import { TerrainUndoBar } from '../shared/terrain-undo-bar/terrain-undo-bar';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { RangeFillDirective } from '@editor/directives/range-fill.directive';

/** Caves tab: create/edit/pit/fill modes, draft node editing, and apply/cancel actions. */
@Component({
  selector: 'editor-terrain-caves-tab',
  imports: [RangeFillDirective, InpectorTogglePanel, TerrainUndoBar],
  templateUrl: './terrain-caves-tab.html',
  styleUrl: './terrain-caves-tab.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TerrainCavesTab {
  protected readonly tr = tr;
  protected readonly maxCaveRadius = MAX_CAVE_RADIUS;

  readonly caveModes: { id: CaveMode; label: string }[] = [
    { id: 'create', label: tr('cave.create') },
    { id: 'edit', label: tr('cave.edit') },
    { id: 'pit', label: 'Pit' },
    { id: 'fill', label: tr('cave.fill') },
  ];

  readonly caveKinds: { id: CaveNodeKind; label: string }[] = [
    { id: 'entrance', label: tr('cave.entrance') },
    { id: 'tunnel', label: tr('cave.tunnel') },
    { id: 'chamber', label: tr('cave.chamber') },
  ];

  constructor(protected readonly state: TerrainInspectorStateService) {}

  get cave() { return this.state.cave; }
  get caveNode(): CaveDraftNode | undefined { return this.cave.draft.nodes[this.cave.draft.selected]; }
  get caveDrawing(): boolean { return this.state.tool === 'cave' && (this.cave.mode === 'create' || this.cave.mode === 'edit'); }
  get caveRoofOpens(): boolean { const n = this.caveNode; return !!n && caveRoofOpens(n); }
  get caveLinks(): number { return this.cave.draft.links.filter((l) => l.to === this.cave.draft.selected).length; }

  setCaveMode(mode: CaveMode): void {
    const same = this.state.tool === 'cave' && this.cave.mode === mode;
    this.cave.mode = mode;
    this.resetDraft();
    this.state.tool = same ? null : 'cave';
    this.state.publish();
  }

  setCaveKind(kind: CaveNodeKind): void {
    setCaveNodeKind(this.cave.draft, this.cave.draft.selected, kind);
  }

  setCaveNode(key: 'r' | 'depth', e: Event): void {
    const n = this.caveNode;
    if (n) n[key] = Number((e.target as HTMLInputElement).value);
  }

  setCaveRough(e: Event): void {
    this.cave.draft.rough = Number((e.target as HTMLInputElement).value) / 100;
  }

  setPitRadius(e: Event): void {
    this.state.setBrushValue('radius', Number((e.target as HTMLInputElement).value));
  }

  setPitDepth(e: Event): void {
    this.cave.pitDepth = Number((e.target as HTMLInputElement).value);
  }

  deleteCaveNode(): void {
    removeCaveNode(this.cave.draft, this.cave.draft.selected);
  }

  /** Digs the draft (joining the caves it links to), as one undo step, and starts a new one. */
  applyCave(): void {
    if (!this.cave.draft.nodes.length) return;
    const { cave, replaces } = draftToCave(this.cave.draft, TerrainEditBehaviour.caveSpace(this.state.terrain));
    this.state.terrain.applyCave(cave, replaces);
    this.resetDraft();
  }

  resetDraft(): void {
    this.cave.draft = emptyCaveDraft(this.cave.draft.rough, Math.floor(Math.random() * 1e6));
  }
}
