import { INSPECTED_BEHAVIOUR } from './inspected-behaviour';
import { Component, Input, ChangeDetectionStrategy, forwardRef } from "@angular/core";
import { InpectorTogglePanel } from "@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel";
import { BooleanInspector } from "@editor/inspectors/controls/boolean-inspector/boolean-inspector";
import { TextInputInspector } from "@editor/inspectors/controls/text-input-inspector/text-input-inspector";
import {
  Color,
  CullFace,
  DephFunction,
  EntityBehaviour,
  FaceWinding,
  NumberRange,
  RenderLayer,
} from "omega-game-engine";
import { DropdownItem } from "src/app/components/dropdown/dropdown";
import { BehaviourPanel } from "@editor/inspectors/behaviour-panel/behaviour-panel";
import { DefaultInspector } from "../default-inspector/default-inspector";
import { EnumInspector } from "../enum-inspector/enum-inspector";
import {
  ITargetProperty,
  ObjectInspector,
} from "../object-inspector/object-inspector";
import type { Shader } from "omega-game-engine";
import { ShaderInspector } from "../shader-inspector/shader-inspector";
import { MaterialInspector } from "../material-inspector/material-inspector";
import { scoped, Translate } from "../../../i18n/i18n";
import { InspectorLayout, InspectorLayouts, InspectorRow } from "../inspector-spec/inspector-layout";
import { BehaviourTarget } from "../settings/behaviour-target";
import { SettingRow } from "../settings/setting-row/setting-row";

/** The texts of a spec's rows are already for people. */
const asWritten: Translate = (key) => key;

const tr = scoped("editor.inspectors.behaviour_inspector");

/**
 * @component
 * @description
 * Inspector component responsible for displaying and allowing modification of properties
 * related to an EntityBehaviour instance. It dynamically renders inspectors based on
 * the properties of the selected behaviour object, handling enums and booleans specifically.
 */
@Component({
  selector: "editor-behaviour-inspector",
  providers: [{ provide: INSPECTED_BEHAVIOUR, useExisting: forwardRef(() => BehaviourInspector) }],
  imports: [
    ObjectInspector,
    InpectorTogglePanel,
    TextInputInspector,
    BooleanInspector,
    EnumInspector,
    BehaviourPanel,
    ShaderInspector,
    MaterialInspector,
    DefaultInspector,
    SettingRow,
  ],
  templateUrl: "./behaviour-inspector.html",
  styleUrl: "./behaviour-inspector.scss",
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class BehaviourInspector extends ObjectInspector {
  /**
   * @private
   * @readonly
   * @description Translation helper instance.
   */
  protected readonly tr = tr;
  protected readonly asWritten = asWritten;

  /** The fields as the class's inspector attributes lay them out (their order, sections, sliders). */
  protected layout: InspectorLayout<ITargetProperty> = { description: "", rows: [] };
  /** What a slider row sets. */
  protected target?: BehaviourTarget;

  /**
   * @private
   * @description Array to hold properties rendered for general inspection.
   */
  _renderProperties: ITargetProperty[] = [];
  /**
   * @private
   * @description Array to hold properties rendered specifically for boolean toggles.
   */
  _renderEnable: ITargetProperty[] = [];

  /**
   * @private
   * @description Prepares mapping structures for rendering various rendering-related enums.
   * Maps enum names to an array of objects containing the key (name) and value of each enum member.
   */
  protected drawingEnums: { [key: string]: { key: string; value: number }[] } =
    {
      renderLayer: Object.keys(RenderLayer)
        .filter((k) => Number.isNaN(+k))
        .map((e: string) => {
          return { key: e, value: (RenderLayer as any)[e] as number };
        }),

      cullFace: Object.keys(CullFace)
        .filter((k) => Number.isNaN(+k))
        .map((e: string) => {
          return { key: e, value: (CullFace as any)[e] };
        }),

      dephMode: Object.keys(DephFunction)
        .filter((k) => Number.isNaN(+k))
        .map((e: string) => {
          return { key: e, value: (DephFunction as any)[e] };
        }),

      faceWinding: Object.keys(FaceWinding)
        .filter((k) => Number.isNaN(+k))
        .map((e: string) => {
          return { key: e, value: (FaceWinding as any)[e] };
        }),
    };
  /**
   * @private
   * @readonly
   * @description List of property names that are boolean and should be rendered as toggles.
   */
  protected renderBooleans = [
    "enableCullFace",
    "enableDephTest",
    "enableBlend",
    "writeToDephBuffer",
    "castShadows",
    "receiveShadows",
  ];

  /**
   * @override
   * @description Defines properties that should be explicitly denied rendering in this inspector.
   * Includes internal properties, engine-related properties, and specific behaviour properties.
   */
  override denyProperties: string[] = [
    "active",
    // A renderer's hold on its material file: state, not a setting.
    "materialHandle",
    "parent",
    "enableLights",
    "mesh",
    "time",
    "drawPrimitiveType",
    ...Object.keys(this.drawingEnums),
    "blendMode", // inner emuns
    ...this.renderBooleans,
  ];

  /**
   * @input behaviour
   * @description Setter for the behaviour object. When set, it updates the internal selected object and triggers property loading.
   * @param {EntityBehaviour} value - The EntityBehaviour instance to inspect.
   */
  @Input() set behaviour(value: EntityBehaviour) {
    this._selectedObject = {
      key: value.className,
      type: value.className,
      property: value,
    };
    this.loadProperties();
  }

  /**
   * @getter behaviour
   * @description Gets the currently selected EntityBehaviour object.
   * @returns {EntityBehaviour | undefined} The behaviour object, or undefined if not selected.
   */
  get behaviour() {
    return this._selectedObject?.property;
  }

  /** Puts the shader's material beside the shader, so a renderer shows its material at once. */
  private liftMaterial(): void {
    const material = (this._selectedObject?.property as { shader?: Shader } | undefined)?.shader?.material;
    if (!material) return;
    const at = this._properties.findIndex((p) => p.type === "shader");
    const item: ITargetProperty = { key: "material", type: "material", value: material, name: material.name || "", property: {} };
    this._properties.splice(at < 0 ? this._properties.length : at, 0, item);
  }

  /**
   * @override
   * @description Overrides the base loadProperties method. It first calls the super implementation,
   * then iterates through defined drawing enums and boolean properties to populate
   * _renderProperties and _renderEnable arrays respectively.
   */
  /**
   * What the shader's inspector leaves out because this one shows it: a
   * renderer's material is shown at the renderer, not inside its shader.
   */
  protected readonly shownAbove = ["material"];

  protected override loadProperties(): void {
    super.loadProperties();
    this.liftMaterial();
    const behaviour = this._selectedObject?.property as EntityBehaviour | undefined;
    this.layout = behaviour ? InspectorLayouts.of(behaviour, this._properties) : { description: "", rows: [] };
    if (behaviour && this.target?.behaviour !== behaviour) this.target = new BehaviourTarget(behaviour);
    this._renderProperties = [];
    this._renderEnable = [];

    for (const enumName of Object.keys(this.drawingEnums)) {
      const value = this._selectedObject?.property[enumName];
      const arrayValues: DropdownItem[] = [];
      for (const enumObj of this.drawingEnums[enumName]) {
        arrayValues.push(enumObj);
      }
      if (value != undefined) {
        const p: ITargetProperty = {
          key: enumName,
          type: "enum",
          property: arrayValues,
          value: arrayValues.find((e) => e.value == value),
        };

        this._renderProperties.push(p);
      }
    }

    for (const boolName of this.renderBooleans) {
      const value = this._selectedObject?.property[boolName];

      if (value != undefined) {
        const p: ITargetProperty = {
          key: boolName,
          type: "boolean",
          property: this._selectedObject?.property[boolName],
          value: value,
        };

        this._renderEnable.push(p);
      }
    }
  }

  /**
   * @method onEnumChanged
   * @description Handles the change event for an enum property. Updates the selected behaviour's property value.
   * @param {ITargetProperty} item - The property definition being changed.
   * @param {DropdownItem} $event - The selected item from the dropdown.
   */
  onEnumChanged(item: ITargetProperty, $event: DropdownItem) {
    this._selectedObject!.property[item.key] = $event.value;
  }

  /**
   * @method onDefaultChanged
   * @description Handles the change event for a default property. Updates the selected behaviour's property value.
   * @param {ITargetProperty} item - The property definition being changed.
   * @param {string | number | boolean | NumberRange | Color} value - The new value assigned to the property.
   */
  onDefaultChanged(
    row: InspectorRow<ITargetProperty>,
    value: string | number | boolean | NumberRange | Color,
  ) {
    if (value instanceof Event || row.readOnly) return;

    this.behaviour[row.item.key] = InspectorLayouts.clamp(row, value);
  }
}
