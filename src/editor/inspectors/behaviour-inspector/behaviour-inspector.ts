import { INSPECTED_BEHAVIOUR } from './inspected-behaviour';
import { Component, Input, ChangeDetectionStrategy, forwardRef } from "@angular/core";
import { TextInputInspector } from "@editor/inspectors/controls/text-input-inspector/text-input-inspector";
import { Color, EntityBehaviour, EntityRefs, getInspectorSpec, InspectorReference, NumberRange, RendererBehaviour } from "omega-game-engine";
import type { Shader } from "omega-game-engine";
import { BehaviourPanel } from "@editor/inspectors/behaviour-panel/behaviour-panel";
import { DefaultInspector } from "../default-inspector/default-inspector";
import { ITargetProperty, ObjectInspector } from "../object-inspector/object-inspector";
import { ShaderInspector } from "../shader-inspector/shader-inspector";
import { MaterialInspector } from "../material-inspector/material-inspector";
import { scoped } from "../../../i18n/i18n";
import { InspectorLayout, InspectorLayouts, InspectorRow } from "../inspector-spec/inspector-layout";
import { SpecRow } from "../inspector-spec/spec-row/spec-row";
import { BehaviourTarget } from "../settings/behaviour-target";
import { ReferenceSlot, ReferenceValue } from "../reference-slot/reference-slot";

const tr = scoped("editor.inspectors.behaviour_inspector");

/**
 * @component
 * @description
 * The inspector of a behaviour that has none of its own: a game's scripts, and the engine's
 * classes without a list of settings. It shows the behaviour's fields as its class's inspector
 * attributes lay them out (sections, order, sliders, lists, read-only and hidden fields).
 */
@Component({
  selector: "editor-behaviour-inspector",
  providers: [{ provide: INSPECTED_BEHAVIOUR, useExisting: forwardRef(() => BehaviourInspector) }],
  imports: [
    ObjectInspector,
    TextInputInspector,
    BehaviourPanel,
    ShaderInspector,
    MaterialInspector,
    DefaultInspector,
    SpecRow,
    ReferenceSlot,
  ],
  templateUrl: "./behaviour-inspector.html",
  styleUrl: "./behaviour-inspector.scss",
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class BehaviourInspector extends ObjectInspector {
  protected readonly tr = tr;

  /** The fields as the class's inspector attributes lay them out. */
  protected layout: InspectorLayout<ITargetProperty> = { description: "", rows: [] };
  /** What a slider row sets. */
  protected target?: BehaviourTarget;

  /**
   * @override
   * @description What every behaviour has and the panel shows already (its switch), or that is
   * not a setting. A class hides the rest of its own with `@hidden`.
   */
  override denyProperties: string[] = ["active", "parent"];

  /**
   * @input behaviour
   * @description The behaviour to inspect.
   */
  @Input() set behaviour(value: EntityBehaviour) {
    this._selectedObject = {
      key: value.className,
      type: value.className,
      property: value,
    };
    this.loadProperties();
  }

  get behaviour() {
    return this._selectedObject?.property;
  }

  /**
   * What the shader's inspector leaves out because this one shows it: a
   * renderer's material is shown at the renderer, not inside its shader.
   */
  protected readonly shownAbove = ["material"];

  /** Puts the shader's material beside the shader, so a renderer shows its material at once. */
  private liftMaterial(): void {
    const material = (this._selectedObject?.property as { shader?: Shader } | undefined)?.shader?.material;
    if (!material) return;
    const at = this._properties.findIndex((p) => p.type === "shader");
    const item: ITargetProperty = { key: "material", type: "material", value: material, name: material.name || "", property: {} };
    this._properties.splice(at < 0 ? this._properties.length : at, 0, item);
  }

  protected override loadProperties(): void {
    super.loadProperties();
    const behaviour = this._selectedObject?.property as EntityBehaviour | undefined;
    this._properties = this._properties.filter((p) => !BehaviourInspector.baseField(behaviour, p.key));
    if (behaviour) this._properties = this.withReferences(behaviour, this._properties);
    this.liftMaterial();
    this.layout = behaviour ? InspectorLayouts.of(behaviour, this._properties) : { description: "", rows: [] };
    if (behaviour && this.target?.behaviour !== behaviour) this.target = new BehaviourTarget(behaviour);
  }

  /**
   * The fields with the reference slots in their declared places: an `@entity` or `@prefab`
   * field is shown even when it is empty, and an entity field without the attribute is one too.
   */
  private withReferences(behaviour: EntityBehaviour, found: ITargetProperty[]): ITargetProperty[] {
    const fields = getInspectorSpec(behaviour).fields, byKey = new Map(found.map((p) => [p.key, p]));
    return Object.keys(behaviour)
      .filter((key) => this.isPropertyValid(key) && !BehaviourInspector.baseField(behaviour, key))
      .flatMap((key): ITargetProperty[] => {
        const seen = byKey.get(key);
        const reference: InspectorReference | undefined = fields[key]?.reference ?? (seen?.type === "entity" ? { kind: "entity" } : undefined);
        if (reference) return [{ key, type: "reference", value: behaviour[key], name: "", property: reference }];
        return seen ? [seen] : [];
      })
      .concat(found.filter((p) => !(p.key in behaviour)));
  }

  /** The id of the entity a field points at that was not found in the scene. */
  protected missingOf(key: string): string | undefined {
    return this.behaviour ? EntityRefs.waitingFor(this.behaviour, key) : undefined;
  }

  /** Gives a reference field what was dropped in or picked. */
  onReferencePicked(row: InspectorRow<ITargetProperty>, value: ReferenceValue): void {
    if (row.readOnly) return;
    const behaviour = this.behaviour as EntityBehaviour & Record<string, unknown>;
    EntityRefs.forget(behaviour, row.item.key);
    behaviour[row.item.key] = (row.item.property as InspectorReference).kind === "prefab" ? (value ?? "") : value;
    row.item.value = behaviour[row.item.key];
  }

  /**
   * A field every behaviour gets from its base classes and that is no setting of its own: the
   * serializer's `name`, and the `renderLayer` of a behaviour that draws nothing (only renderers
   * are drawn by layer).
   */
  static baseField(behaviour: EntityBehaviour | undefined, key: string): boolean {
    if (key === "name") return true;
    return key === "renderLayer" && !(behaviour instanceof RendererBehaviour);
  }

  /**
   * @method onDefaultChanged
   * @description Sets a field from its control, inside the limits its attributes give.
   */
  onDefaultChanged(
    row: InspectorRow<ITargetProperty>,
    value: string | number | boolean | NumberRange | Color,
  ) {
    if (value instanceof Event || row.readOnly) return;

    this.behaviour[row.item.key] = InspectorLayouts.clamp(row, value);
  }
}
