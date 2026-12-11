import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { EditorService } from '@editor/services/editor.service';
import { ColliderBehaviour, ColliderShape, MeshData, MeshRendererBehaviour, RigidBodyBehaviour, RigidBodyType } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.physics_inspector');

/** The shapes the inspector edits (meshes and heightfields come from code, such as terrains). */
type EditableShape = 'box' | 'sphere' | 'capsule' | 'cylinder';

/**
 * The inspector of the physics behaviours: a collider's shape, size, offset
 * and surface, and a body's kind, mass and damping. In the viewport the
 * selected entity's colliders are drawn as wires (ColliderGizmo); the
 * simulation runs while the scene plays.
 */
@Component({
  selector: 'editor-physics-inspector',
  imports: [InpectorTogglePanel, Icon],
  templateUrl: './physics-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './physics-inspector.scss',
})
export class PhysicsInspector {
  protected readonly tr = tr;

  @Input() behaviour!: ColliderBehaviour | RigidBodyBehaviour;

  readonly shapes: { id: EditableShape; label: string }[] = [
    { id: 'box', label: 'Box' }, { id: 'sphere', label: tr('label.shape_sphere') }, { id: 'capsule', label: tr('label.shape_capsule') }, { id: 'cylinder', label: tr('label.shape_cylinder') },
  ];
  readonly bodyTypes: { id: RigidBodyType; label: string; hint: string }[] = [
    { id: RigidBodyType.Dynamic, label: tr('label.body_dynamic'), hint: tr('info.body_dynamic_hint') },
    { id: RigidBodyType.Kinematic, label: tr('label.body_kinematic'), hint: tr('info.body_kinematic_hint') },
    { id: RigidBodyType.Fixed, label: tr('label.body_fixed'), hint: tr('info.body_fixed_hint') },
  ];

  constructor(private editorService: EditorService, private confirmation: ConfirmationService) {}

  get collider(): ColliderBehaviour | null { return this.behaviour instanceof ColliderBehaviour ? this.behaviour : null; }
  get body(): RigidBodyBehaviour | null { return this.behaviour instanceof RigidBodyBehaviour ? this.behaviour : null; }
  get title(): string { return this.collider ? tr('title.collider') : tr('title.rigid_body'); }

  // ---- Collider ----

  get shapeType(): string { return this.collider?.shape.type ?? ''; }
  get editable(): boolean { return this.shapes.some((s) => s.id === this.shapeType); }
  /** The shape's numbers, read as the shape it is now. */
  get dims(): { halfExtents?: [number, number, number]; radius?: number; halfHeight?: number } {
    return (this.collider?.shape ?? {}) as { halfExtents?: [number, number, number]; radius?: number; halfHeight?: number };
  }

  /** Changes the shape, keeping its size roughly (the largest half extent becomes the radius and so on). */
  setShape(e: Event): void {
    const c = this.collider;
    if (!c) return;
    const type = (e.target as HTMLSelectElement).value as EditableShape;
    const s = this.size(c.shape);
    c.shape = this.shapeOf(type, s.x, s.y, s.z);
  }

  setHalfExtent(axis: 0 | 1 | 2, e: Event): void {
    const c = this.collider;
    if (c?.shape.type !== 'box') return;
    const h: [number, number, number] = [...c.shape.halfExtents];
    h[axis] = Math.max(Number((e.target as HTMLInputElement).value), 0.001);
    c.shape = { type: 'box', halfExtents: h };
  }

  setRound(key: 'radius' | 'halfHeight', e: Event): void {
    const c = this.collider;
    if (!c) return;
    const v = Math.max(Number((e.target as HTMLInputElement).value), key === 'radius' ? 0.001 : 0);
    if (c.shape.type === 'sphere' && key === 'radius') c.shape = { type: 'sphere', radius: v };
    else if (c.shape.type === 'capsule' || c.shape.type === 'cylinder') c.shape = { ...c.shape, [key]: v };
  }

  setOffset(axis: 0 | 1 | 2, e: Event): void {
    const c = this.collider;
    if (!c) return;
    const o = [...c.offset];
    o[axis] = Number((e.target as HTMLInputElement).value);
    c.offset = o;
  }

  setColliderNumber(key: 'friction' | 'restitution' | 'density' | 'mass', e: Event): void {
    const c = this.collider;
    if (c) c[key] = Math.max(Number((e.target as HTMLInputElement).value), 0);
  }

  toggleCollider(key: 'sensor' | 'contactEvents'): void {
    const c = this.collider;
    if (c) c[key] = !c[key];
  }

  /** The mesh on the collider's entity, for "fit to the mesh". */
  get mesh(): MeshData | null {
    return this.collider ? PhysicsInspector.meshOf(this.collider) : null;
  }

  static meshOf(c: ColliderBehaviour): MeshData | null {
    return c.parent?.getBehaviour(MeshRendererBehaviour)?.mesh?.meshData ?? null;
  }

  fitToMesh(): void {
    if (this.collider) this.fit(this.collider);
  }

  /** Sizes and places a collider's shape around its entity's mesh (in its local space, like the collider). */
  private fit(c: ColliderBehaviour): void {
    const mesh = PhysicsInspector.meshOf(c);
    const b = mesh && MeshData.getBoundingBox(mesh.vertices);
    if (!b) return;
    const x = (b.max_x - b.min_x) / 2, y = (b.max_y - b.min_y) / 2, z = (b.max_z - b.min_z) / 2;
    c.offset = [(b.max_x + b.min_x) / 2, (b.max_y + b.min_y) / 2, (b.max_z + b.min_z) / 2];
    const type = (this.shapes.some((s) => s.id === c.shape.type) ? c.shape.type : 'box') as EditableShape;
    c.shape = this.shapeOf(type, x, y, z);
  }

  /** Half sizes along x, y and z of a shape. */
  private size(shape: ColliderShape): { x: number; y: number; z: number } {
    switch (shape.type) {
      case 'box': return { x: shape.halfExtents[0], y: shape.halfExtents[1], z: shape.halfExtents[2] };
      case 'sphere': return { x: shape.radius, y: shape.radius, z: shape.radius };
      case 'capsule': return { x: shape.radius, y: shape.halfHeight + shape.radius, z: shape.radius };
      case 'cylinder': return { x: shape.radius, y: shape.halfHeight, z: shape.radius };
      default: return { x: 0.5, y: 0.5, z: 0.5 };
    }
  }

  /** A shape of a kind filling half sizes x, y, z (round ones along y). */
  private shapeOf(type: EditableShape, x: number, y: number, z: number): ColliderShape {
    const r = Math.max(x, z, 0.001);
    switch (type) {
      case 'sphere': return { type: 'sphere', radius: Math.max(x, y, z, 0.001) };
      case 'capsule': return { type: 'capsule', radius: r, halfHeight: Math.max(y - r, 0) };
      case 'cylinder': return { type: 'cylinder', radius: r, halfHeight: Math.max(y, 0.001) };
      default: return { type: 'box', halfExtents: [Math.max(x, 0.001), Math.max(y, 0.001), Math.max(z, 0.001)] };
    }
  }

  // ---- Body ----

  setBodyType(e: Event): void {
    const b = this.body;
    if (b) b.bodyType = (e.target as HTMLSelectElement).value as RigidBodyType;
  }

  get bodyHint(): string {
    return this.bodyTypes.find((t) => t.id === this.body?.bodyType)?.hint ?? '';
  }

  setBodyNumber(key: 'mass' | 'linearDamping' | 'angularDamping' | 'gravityScale', e: Event): void {
    const b = this.body;
    if (b) b[key] = Number((e.target as HTMLInputElement).value);
  }

  toggleBody(key: 'ccd' | 'canSleep'): void {
    const b = this.body;
    if (b) b[key] = !b[key];
  }

  /** The body's colliders: on its entity or below it. */
  get hasCollider(): boolean {
    const e = this.body?.parent;
    if (!e) return true;
    const walk = (x: typeof e): boolean => !!x.getBehaviour(ColliderBehaviour) || x.transform.children.some((t) => !!t.parentEntity && walk(t.parentEntity));
    return walk(e);
  }

  addCollider(): void {
    const e = this.body?.parent;
    if (!e) return;
    const c = new ColliderBehaviour();
    e.addBehaviour(c);
    this.fit(c);
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  // ---- Both ----

  toggleActive(): void {
    this.behaviour.active = !this.behaviour.active;
  }

  remove(): void {
    this.confirmation.confirm({
      title: tr('button.remove'),
      message: tr('question.remove_entity', { toLowerCase: this.title.toLowerCase() }),
      confirmText: tr('button.remove'), cancelText: tr('button.cancel'),
    }).subscribe((ok) => {
      if (!ok) return;
      this.behaviour.parent?.removeBehaviour(this.behaviour);
      this.editorService.onSceneUpdated.emit(this.editorService.scene);
    });
  }
}
