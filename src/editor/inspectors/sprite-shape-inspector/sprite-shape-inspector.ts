import { ChangeDetectionStrategy, Component, inject, Input, OnDestroy } from '@angular/core';
import { Point2, SpriteShapeBehaviour } from 'omega-game-engine';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { TextureChoice } from '@editor/assets/texture-refs';
import { EditorService } from '@editor/core/editor.service';
import { SceneHistoryService } from '@editor/scene/history/scene-history.service';
import { ShapeHandles } from '@editor/sprites/shape-handles';
import { scoped } from '../../../i18n/i18n';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SHAPE_EDGE_FIELDS, SHAPE_FILL_FIELDS, SHAPE_LOOK_SECTIONS, SHAPE_OUTLINE_FIELDS } from './sprite-shape-fields';
import { ShapePoints } from './shape-points';

const tr = scoped('editor.inspectors.sprite_shape_inspector');

/** A sprite shape's inspector: its points (typed, or edited in the Scene view), fill, edge and sorting. */
@Component({
  selector: 'editor-sprite-shape-inspector',
  imports: [BehaviourPanel, SettingSections, TextureSlot],
  templateUrl: './sprite-shape-inspector.html',
  styleUrls: ['../settings/settings.scss', './sprite-shape-inspector.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SpriteShapeInspector implements OnDestroy {
  protected readonly tr = tr;
  protected readonly outline = [SHAPE_OUTLINE_FIELDS];
  protected readonly fill = [SHAPE_FILL_FIELDS];
  protected readonly edge = [SHAPE_EDGE_FIELDS];
  protected readonly look = SHAPE_LOOK_SECTIONS;
  protected target!: BehaviourTarget<SpriteShapeBehaviour>;

  private readonly editor = inject(EditorService);
  private readonly history = inject(SceneHistoryService);

  @Input({ required: true }) set shape(shape: SpriteShapeBehaviour) {
    if (this.target && this.target.behaviour !== shape) this.stopEditing();
    this.target = new BehaviourTarget(shape);
  }

  protected get behaviour(): SpriteShapeBehaviour {
    return this.target.behaviour;
  }

  protected get editing(): boolean {
    return this.editor.shapeEdit.value?.shape === this.behaviour;
  }

  protected toggleEditing(): void {
    if (this.editing) {
      this.stopEditing();
      return;
    }
    // One tool at a time: the terrain's and the tile brush stop.
    if (this.editor.terrainTool.value) this.editor.terrainTool.next(null);
    if (this.editor.tilePaint.value) this.editor.tilePaint.next(null);
    this.editor.shapeEdit.next({ shape: this.behaviour, record: (before, after) => this.record(before, after, tr('label.history_points')) });
  }

  protected setFill(choice: TextureChoice | null): void {
    this.target.set('fillUri', choice?.uri ?? '');
  }

  protected setEdge(choice: TextureChoice | null): void {
    this.target.set('edgeUri', choice?.uri ?? '');
  }

  protected setCoordinate(index: number, axis: 0 | 1, event: Event): void {
    const next = ShapePoints.setCoordinate(this.behaviour.points, index, axis, Number((event.target as HTMLInputElement).value));
    if (next) this.change(next, tr('label.history_points'));
  }

  protected add(): void {
    this.change(ShapePoints.append(this.behaviour.points), tr('label.history_add_point'));
  }

  protected remove(index: number): void {
    this.change(ShapeHandles.remove(this.behaviour.points, index, this.behaviour.closed ? 3 : 2), tr('label.history_remove_point'));
  }

  private change(points: Point2[], label: string): void {
    const before = ShapePoints.copy(this.behaviour.points);
    if (ShapeHandles.same(before, points)) return;
    this.behaviour.points = points;
    this.behaviour.refresh();
    this.record(before, ShapePoints.copy(points), label);
  }

  private stopEditing(): void {
    if (this.editing) this.editor.shapeEdit.next(null);
  }

  private record(before: Point2[], after: Point2[], label: string): void {
    const uuid = this.behaviour.parent?.uuid;
    if (!uuid) return;
    const set = (points: Point2[]) => {
      const scene = this.editor.scene;
      const shape = scene?.getEntitieByUuid(uuid)?.getBehaviour(SpriteShapeBehaviour);
      if (!shape) return;
      shape.points = ShapePoints.copy(points);
      shape.refresh();
      this.editor.onSceneUpdated.emit(scene!);
    };
    this.history.record({ label, undo: () => set(before), redo: () => set(after) });
    if (this.editor.scene) this.editor.onSceneUpdated.emit(this.editor.scene);
  }

  ngOnDestroy(): void {
    this.stopEditing();
  }
}
