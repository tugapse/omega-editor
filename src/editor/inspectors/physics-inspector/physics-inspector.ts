import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { EditorService } from '@editor/core/editor.service';
import { ColliderBehaviour, ColliderShape, MeshData, MeshRendererBehaviour, RigidBodyBehaviour, RigidBodyType } from 'omega-game-engine';
import { AxisChecks } from './axis-checks/axis-checks';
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
  imports: [InpectorTogglePanel, Icon, AxisChecks],
  templateUrl: './physics-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './physics-inspector.scss',
})
export class PhysicsInspector {
  protected readonly tr = tr;

  /**
   * @input behaviour The physics behaviour (ColliderBehaviour or RigidBodyBehaviour) being inspected.
   */
  @Input() behaviour!: ColliderBehaviour | RigidBodyBehaviour;

  /**
   * @readonly shapes An array defining the editable shape types for colliders.
   */
  readonly shapes: { id: EditableShape; label: string }[] = [
    { id: 'box', label: 'Box' }, { id: 'sphere', label: tr('label.shape_sphere') }, { id: 'capsule', label: tr('label.shape_capsule') }, { id: 'cylinder', label: tr('label.shape_cylinder') },
  ];
  /**
   * @readonly bodyTypes An array defining the editable rigid body types.
   */
  readonly bodyTypes: { id: RigidBodyType; label: string; hint: string }[] = [
    { id: RigidBodyType.Dynamic, label: tr('label.body_dynamic'), hint: tr('info.body_dynamic_hint') },
    { id: RigidBodyType.Kinematic, label: tr('label.body_kinematic'), hint: tr('info.body_kinematic_hint') },
    { id: RigidBodyType.Fixed, label: tr('label.body_fixed'), hint: tr('info.body_fixed_hint') },
  ];

  /**
   * @param editorService Service providing access to the editor state and scene.
   * @param confirmation Service for displaying confirmation dialogs.
   */
  constructor(private editorService: EditorService, private confirmation: ConfirmationService) {}

  /**
   * @returns The ColliderBehaviour instance if the current behaviour is a collider, otherwise null.
   */
  get collider(): ColliderBehaviour | null { return this.behaviour instanceof ColliderBehaviour ? this.behaviour : null; }
  /**
   * @returns The RigidBodyBehaviour instance if the current behaviour is a rigid body, otherwise null.
   */
  get body(): RigidBodyBehaviour | null { return this.behaviour instanceof RigidBodyBehaviour ? this.behaviour : null; }
  /**
   * @returns The title string for the inspector, differentiating between collider and rigid body.
   */
  get title(): string { return this.collider ? tr('title.collider') : tr('title.rigid_body'); }

  // ---- Collider ----

  /**
   * @returns The current shape type string of the collider.
   */
  get shapeType(): string { return this.collider?.shape.type ?? ''; }
  /**
   * @returns True if the current shape type is one of the editable shapes.
   */
  get editable(): boolean { return this.shapes.some((s) => s.id === this.shapeType); }
  /**
   * @returns The dimensions of the collider's shape, structured by type.
   */
  get dims(): { halfExtents?: [number, number, number]; radius?: number; halfHeight?: number } {
    return (this.collider?.shape ?? {}) as { halfExtents?: [number, number, number]; radius?: number; halfHeight?: number };
  }

  /**
   * Changes the shape of the collider, attempting to preserve its size based on the current dimensions.
   * @param e The event triggered by the shape selection change.
   */
  setShape(e: Event): void {
    const c = this.collider;
    if (!c) return;
    const type = (e.target as HTMLSelectElement).value as EditableShape;
    const s = this.size(c.shape);
    c.shape = this.shapeOf(type, s.x, s.y, s.z);
  }

  /**
   * Sets the half-extent along a specific axis for a box collider.
   * @param axis The axis (0, 1, or 2) to modify.
   * @param e The event triggered by the input change.
   */
  setHalfExtent(axis: 0 | 1 | 2, e: Event): void {
    const c = this.collider;
    if (c?.shape.type !== 'box') return;
    const h: [number, number, number] = [...c.shape.halfExtents];
    h[axis] = Math.max(Number((e.target as HTMLInputElement).value), 0.001);
    c.shape = { type: 'box', halfExtents: h };
  }

  /**
   * Sets the radius or half-height dimension for spherical, capsule, or cylinder shapes.
   * @param key The dimension to set ('radius' or 'halfHeight').
   * @param e The event triggered by the input change.
   */
  setRound(key: 'radius' | 'halfHeight', e: Event): void {
    const c = this.collider;
    if (!c) return;
    const v = Math.max(Number((e.target as HTMLInputElement).value), key === 'radius' ? 0.001 : 0);
    if (c.shape.type === 'sphere' && key === 'radius') c.shape = { type: 'sphere', radius: v };
    else if (c.shape.type === 'capsule' || c.shape.type === 'cylinder') c.shape = { ...c.shape, [key]: v };
  }

  /**
   * Sets the offset along a specific axis for the collider.
   * @param axis The axis (0, 1, or 2) to modify.
   * @param e The event triggered by the input change.
   */
  setOffset(axis: 0 | 1 | 2, e: Event): void {
    const c = this.collider;
    if (!c) return;
    const o = [...c.offset];
    o[axis] = Number((e.target as HTMLInputElement).value);
    c.offset = o;
  }

  /**
   * Sets a physical property (friction, restitution, density, mass) of the collider.
   * @param key The property key to modify.
   * @param e The event triggered by the input change.
   */
  setColliderNumber(key: 'friction' | 'restitution' | 'density' | 'mass', e: Event): void {
    const c = this.collider;
    if (c) c[key] = Math.max(Number((e.target as HTMLInputElement).value), 0);
  }

  /**
   * Toggles a boolean property of the collider (sensor or contactEvents).
   */
  toggleCollider(key: 'sensor' | 'contactEvents'): void {
    const c = this.collider;
    if (c) c[key] = !c[key];
  }

  /**
   * @returns The MeshData associated with the collider's entity, if available.
   */
  get mesh(): MeshData | null {
    return this.collider ? PhysicsInspector.meshOf(this.collider) : null;
  }

  /**
   * Statically retrieves the MeshData from the collider's parent entity's renderer behaviour.
   * @param c The ColliderBehaviour instance.
   * @returns The MeshData, or null if not found.
   */
  static meshOf(c: ColliderBehaviour): MeshData | null {
    return c.parent?.getBehaviour(MeshRendererBehaviour)?.mesh?.meshData ?? null;
  }

  /**
   * Attempts to resize and position the collider's shape to fit the entity's mesh bounding box.
   */
  fitToMesh(): void {
    if (this.collider) this.fit(this.collider);
  }

  /**
   * Sizes and places a collider's shape around its entity's mesh (in its local space, like the collider).
   * @param c The ColliderBehaviour to fit.
   */
  private fit(c: ColliderBehaviour): void {
    const mesh = PhysicsInspector.meshOf(c);
    const b = mesh && MeshData.getBoundingBox(mesh.vertices);
    if (!b) return;
    const x = (b.max_x - b.min_x) / 2, y = (b.max_y - b.min_y) / 2, z = (b.max_z - b.min_z) / 2;
    c.offset = [(b.max_x + b.min_x) / 2, (b.max_y + b.min_y) / 2, (b.max_z + b.min_z) / 2];
    const type = (this.shapes.some((s) => s.id === c.shape.type) ? c.shape.type : 'box') as EditableShape;
    c.shape = this.shapeOf(type, x, y, z);
  }

  /**
   * Converts the shape's internal dimensions into a standardized {x, y, z} size representation.
   * @param shape The ColliderShape to analyze.
   * @returns An object containing the standardized size components.
   */
  private size(shape: ColliderShape): { x: number; y: number; z: number } {
    switch (shape.type) {
      case 'box': return { x: shape.halfExtents[0], y: shape.halfExtents[1], z: shape.halfExtents[2] };
      case 'sphere': return { x: shape.radius, y: shape.radius, z: shape.radius };
      case 'capsule': return { x: shape.radius, y: shape.halfHeight + shape.radius, z: shape.radius };
      case 'cylinder': return { x: shape.radius, y: shape.halfHeight, z: shape.radius };
      default: return { x: 0.5, y: 0.5, z: 0.5 };
    }
  }

  /**
   * Creates a new ColliderShape based on the provided type and standardized size inputs.
   * @param type The desired shape type.
   * @param x The size component for the X axis.
   * @param y The size component for the Y axis.
   * @param z The size component for the Z axis.
   * @returns A new ColliderShape instance.
   */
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

  /** Only forces and contacts respect the frozen axes, so only a dynamic body has them. */
  protected readonly dynamic = RigidBodyType.Dynamic;

  /**
   * Sets the rigid body type of the current behaviour.
   * @param e The event triggered by the body type selection change.
   */
  setBodyType(e: Event): void {
    const b = this.body;
    if (b) b.bodyType = (e.target as HTMLSelectElement).value as RigidBodyType;
  }

  /**
   * @returns The hint string corresponding to the current rigid body type.
   */
  get bodyHint(): string {
    return this.bodyTypes.find((t) => t.id === this.body?.bodyType)?.hint ?? '';
  }

  /**
   * Sets a numerical property of the rigid body (mass, damping, etc.).
   * @param key The property key to modify.
   * @param e The event triggered by the input change.
   */
  setBodyNumber(key: 'mass' | 'linearDamping' | 'angularDamping' | 'gravityScale', e: Event): void {
    const b = this.body;
    if (b) b[key] = Number((e.target as HTMLInputElement).value);
  }

  /**
   * Toggles a boolean property of the rigid body (CCD or canSleep).
   */
  toggleBody(key: 'ccd' | 'canSleep'): void {
    const b = this.body;
    if (b) b[key] = !b[key];
  }

  /**
   * @returns True if the entity associated with the body has any collider attached, either on itself or its children.
   */
  get hasCollider(): boolean {
    const e = this.body?.parent;
    if (!e) return true;
    const walk = (x: typeof e): boolean => !!x.getBehaviour(ColliderBehaviour) || x.transform.children.some((t) => !!t.parentEntity && walk(t.parentEntity));
    return walk(e);
  }

  /**
   * Adds a new ColliderBehaviour to the entity associated with the body and fits it to the mesh.
   */
  addCollider(): void {
    const e = this.body?.parent;
    if (!e) return;
    const c = new ColliderBehaviour();
    e.addBehaviour(c);
    this.fit(c);
    this.editorService.onSceneUpdated.emit(this.editorService.scene);
  }

  // ---- Both ----

  /**
   * Toggles the active state of the physics behaviour.
   */
  toggleActive(): void {
    this.behaviour.active = !this.behaviour.active;
  }

  /**
   * Removes the physics behaviour from its parent entity after user confirmation.
   */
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