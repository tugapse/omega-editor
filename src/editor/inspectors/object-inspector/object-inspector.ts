import { Component, EventEmitter, inject, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { EditorService } from '@editor/services/editor.service';
import { SceneTreeService } from '@editor/services/scene-tree.service';
import {
  CameraType,
  Color,
  ColorMaterial,
  EntityBehaviour,
  FogType,
  SceneEntity,
  LitMaterial,
  LitShader,
  NumberRange,
  Shader,
  Texture,
  Transform,
  UnlitMaterial,
  UnlitShader,
  Vector2,
  Vector3,
  Vector4,
} from 'omega-game-engine';
import { DropdownItem } from 'src/app/components/dropdown/dropdown';
import { BooleanInspector } from '../../components/inspector-components/boolean-inspector/boolean-inspector';
import { TextInputInspector } from '../../components/inspector-components/text-input-inspector/text-input-inspector';
import { VectorInspector } from '../../components/inspector-components/vector-inspector/vector-inspector';
import { ColorInspector } from '../color-inspector/color-inspector';
import { EnumInspector } from '../enum-inspector/enum-inspector';
import { NumberRangeInspector } from '../../components/inspector-components/number-range-inspector/number-range-inspector';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.object_inspector');

/**
 * @interface ITargetObject
 * @description Represents a generic target object within the editor context, holding identification and property data.
 */
export interface ITargetObject {
  [key: string]: any;
  key: string;
  type: string;
  property?: any;
  name?: string;
  value?: any;
}

/**
 * @interface ITargetProperty
 * @description Represents a specific property of a target object, including its value.
 */
export interface ITargetProperty extends ITargetObject {
  value: any;
}

/**
 * @component ObjectInspector
 * @description A component responsible for displaying and allowing modification of the properties of a selected object in the editor.
 * It dynamically renders inspectors based on the property type.
 */
@Component({
  selector: 'editor-object-inspector',
  imports: [
    InpectorTogglePanel,
    TextInputInspector,
    ColorInspector,
    VectorInspector,
    BooleanInspector,
    EnumInspector,
    NumberRangeInspector,
  ],
  templateUrl: './object-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './object-inspector.scss',
})
export class ObjectInspector {
  // Injected services
  protected sceneTreeService = inject(SceneTreeService);
  protected editorService = inject(EditorService);

  // Inputs
  /**
   * @input allowProperties
   * @description An array of property keys that are explicitly allowed to be shown in the inspector.
   */
  @Input() allowProperties: string[] = [];
  /**
   * @input denyProperties
   * @description An array of property keys that are explicitly denied from being shown in the inspector.
   */
  @Input() denyProperties: string[] = ['meshData', 'gl', 'mesh', 'loader'];
  /**
   * @input validTypes
   * @description A list of recognized property types supported by the inspector components.
   */
  @Input() validTypes: string[] = [
    'string',
    'boolean',
    'number',
    'shader',
    'material',
    'color',
    'mesh',
    'vetor234',
    'range',
  ];
  /**
   * @input label
   * @description The default label displayed for the inspector panel.
   */
  @Input() label: string = tr('label.no_title');
  /**
   * @input isChild
   * @description Flag indicating if the object being inspected is a child object.
   */
  @Input() isChild = false;
  /**
   * @input showPrivateProperties
   * @description If true, properties starting with an underscore ('_') will be displayed.
   */
  @Input() showPrivateProperties = false;
  /**
   * @input showAllProperties
   * @description If true, all properties (including private ones, subject to other filters) will be displayed.
   */
  @Input() showAllProperties = true;

  /**
   * @input targetObject
   * @description Setter for the object whose properties are to be inspected. Triggers property loading upon assignment.
   * @param value The ITargetObject to inspect.
   */
  @Input() set targetObject(value: ITargetObject) {
    this._selectedObject = value;
    this.loadProperties();
  }

  // Outputs
  /**
   * @output change
   * @description Emitted whenever a property value within the selected object is changed.
   */
  @Output() change = new EventEmitter<any>();

  // Component state
  protected _selectedObject?: ITargetObject;
  protected _properties: ITargetProperty[] = [];
  protected _enums: { [key: string]: any } = {};

  /**
   * @constructor
   * @description Initializes the component, pre-populating the internal map of known enums.
   */
  constructor() {
    this._enums['fogType'] = this.convertEnumToObject(FogType);
  }

  /**
   * @method onValueChanged
   * @description Handles value changes for standard properties (string, number, boolean, NumberRange).
   * @param property The property object being modified.
   * @param value The new value of the property.
   */
  onValueChanged(
    property: ITargetObject,
    value: string | number | boolean | NumberRange,
  ): void {
    this._onPropertyChanged(property.key, value);
  }

  /**
   * @method onVectorChanged
   * @description Handles value changes for vector properties (Vector2, Vector3, Vector4).
   * @param property The property object being modified.
   * @param value The new vector value.
   */
  onVectorChanged(
    property: ITargetObject,
    value: Vector4 | Vector3 | Vector2,
  ): void {
    this._onPropertyChanged(property.key, value);
  }

  /**
   * @method onColorChanged
   * @description Handles value changes for color properties.
   * @param property The property object being modified.
   * @param value The new Color value.
   */
  onColorChanged(property: ITargetObject, value: Color): void {
    this._onPropertyChanged(property.key, value);
  }

  // Protected methods for template
  /**
   * @method isNotPrivate
   * @description Checks if a property key is not considered private based on current inspector settings.
   * @param key The property key to check.
   * @returns True if the property should not be filtered out as private.
   */
  protected isNotPrivate(key: string): boolean {
    if (this.showPrivateProperties) return true;
    return !key.startsWith('_');
  }

  /**
   * @method isValidPropertyType
   * @description Determines if a property key is valid for display based on object type and inspector settings.
   * @param key The property key to validate.
   * @returns True if the property should be displayed, false otherwise.
   */
  protected isValidPropertyType(key: string): boolean {
    if (!this._selectedObject) return false;
    const value =
      this._selectedObject.property?.[key] || this._selectedObject[key];
    const obType = this.getObjectType(value);
    return this.showAllProperties
      ? true
      : this.isNotPrivate(key) && this.validTypes.includes(obType);
  }

  /**
   * @method convertEnumToObject
   * @description Converts an enum object into an array of key-value pairs suitable for dropdown rendering.
   * @param something The enum object (e.g., FogType).
   * @returns An array of objects containing the enum key and its numeric value.
   */
  protected convertEnumToObject(
    something: any,
  ): { key: string; value: number }[] {
    return Object.keys(something)
      .filter((k) => Number.isNaN(+k))
      .map((e: string) => {
        return { key: e, value: (something as any)[e] as number };
      });
  }

  // Private and protected helpers
  /**
   * @method _onPropertyChanged
   * @description Updates the selected object's property value, emits a change event, and reloads the property list.
   * @param propertyKey The key of the property that was changed.
   * @param value The new value assigned to the property.
   * @private
   */
  private _onPropertyChanged(propertyKey: string, value: any): void {
    if (!this._selectedObject?.property || value instanceof Event) return;

    this._selectedObject.property[propertyKey] = value;
    this.change.emit(this._selectedObject.property);
    this.loadProperties();
  }

  /**
   * @method loadProperties
   * @description Iterates over the properties of the selected object, filters them based on visibility rules, and creates view models for rendering.
   * @private
   */
  protected loadProperties(): void {
    if (!this._selectedObject?.property) {
      this._properties = [];
      return;
    }

    const object = this._selectedObject.property;
    this._properties = Object.keys(object)
      .filter((key) => this.isPropertyValid(key))
      .map((key) => this.createPropertyViewModel(key, object[key]))
      .filter((p) => !!p.key);
  }

  /**
   * @method createPropertyViewModel
   * @description Creates a structured view model for a single property, determining its type and name.
   * @param key The key of the property.
   * @param value The actual value of the property.
   * @returns An ITargetProperty view model.
   */
  protected createPropertyViewModel(key: string, value: any): ITargetProperty {
    if (value === undefined || value === null) {
      return {} as ITargetProperty;
    }

    let type: string = typeof value;
    let name = '';

    if (!!this._enums[key]) {
      type = 'enum';
    } else if (type === 'object') {
      type = this.getObjectType(value);
      name = (value as any).name || '';
    }
    const property = this._enums[key] || {};
    return { key, type, value, name, property };
  }

  /**
   * @method getObjectType
   * @description Infers the appropriate inspector type string based on the runtime type or class name of the value.
   * @param value The value whose type needs to be determined.
   * @returns A string representing the type ('color', 'entity', 'vector234', etc.).
   */
  protected getObjectType(value: object): string {
    const className = (value as any)?.className;

    if (className) {
      switch (className) {
        case 'Color':
          return 'color';
        case 'SceneEntity':
          return 'entity';
      }
    }

    if (value instanceof Transform) return 'transform';
    if (value instanceof SceneEntity) return 'entity';
    if (value instanceof EntityBehaviour) return 'entitybehaviour';
    if (value instanceof Shader) return 'shader';
    if (value instanceof Texture) return 'texture';
    if (value instanceof NumberRange) return 'range';
    if (
      value instanceof ColorMaterial ||
      value instanceof LitMaterial ||
      value instanceof UnlitMaterial
    ) {
      return 'material';
    }
    if (
      value instanceof Vector2 ||
      value instanceof Vector3 ||
      value instanceof Vector4 ||
      value instanceof Float32Array
    ) {
      return 'vector234';
    }

    return typeof value;
  }

  /**
   * @method isPropertyValid
   * @description Checks if a property key should be visible in the inspector based on user settings and object serialization rules.
   * @param key The property key to validate.
   * @returns True if the property is valid for display, false otherwise.
   */
  protected isPropertyValid(key: string): boolean {
    const isPublic = !key.startsWith('_');
    if (!isPublic) {
      return false;
    }

    if (this.allowProperties.length > 0) {
      return this.allowProperties.includes(key);
    }

    // Runtime state the object does not save (tiles, meshes, renderers, the GL
    // context...): editing it would be lost, and drawing it every change
    // detection can cost whole frames.
    const ignored = (this._selectedObject?.property as any)?._serializationIgnoreKeys;
    if (Array.isArray(ignored) && ignored.includes(key)) {
      return false;
    }

    if (this.denyProperties.length > 0) {
      return !this.denyProperties.includes(key);
    }

    return true;
  }

  /**
   * @method updateScene
   * @description Notifies subscribers that the scene data has been updated after a property change.
   * It emits the onSceneUpdated event from the SceneTreeService.
   * @private
   */
  protected updateScene(): void {
    const scene = this.editorService.scene;
    this.editorService.onSceneUpdated.emit(scene);
  }

  /**
   * @method onEnumChange
   * @description Handles the selection change for an enum property.
   * @param key The key of the enum property.
   * @param menuItem The selected dropdown item.
   * @private
   */
  protected onEnumChange(key: string, menuItem: DropdownItem) {
    this._selectedObject!.property[key] = menuItem.value;
    this.editorService.requestCanvasResize();
  }

  /**
   * @method onRangeChange
   * @description Handles the value change for a number range property.
   * @param item The property view model being modified.
   * @param $event The NumberRange event containing the new value.
   * @private
   */
  protected onRangeChange(item: ITargetProperty, $event: NumberRange) {
    this._selectedObject!.property[item.key] = $event;
  }
}