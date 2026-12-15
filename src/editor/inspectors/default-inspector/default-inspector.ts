import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { BooleanInspector } from '@editor/components/inspector-components/boolean-inspector/boolean-inspector';
import { TextInputInspector } from '@editor/components/inspector-components/text-input-inspector/text-input-inspector';
import { VectorInspector } from '@editor/components/inspector-components/vector-inspector/vector-inspector';
import {
  Color,
  NumberRange,
  Vector2,
  Vector3,
  Vector4,
} from 'omega-game-engine';
import { DropdownItem } from 'src/app/components/dropdown/dropdown';
import { ColorInspector } from '../color-inspector/color-inspector';
import { EnumInspector } from '../enum-inspector/enum-inspector';
import { NumberRangeInspector } from '../../components/inspector-components/number-range-inspector/number-range-inspector';
import {
  ITargetObject,
  ITargetProperty,
} from '../object-inspector/object-inspector';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.default_inspector');

/** Fields whose name alone does not read well as a label. */
const LABELS: Record<string, string> = {
  get isMain() { return tr('label.main_camera'); },
};

/**
 * @description Component responsible for displaying and editing properties of a target object within the editor inspector panel.
 * It dynamically renders the appropriate inspector component based on the property type.
 */
@Component({
  selector: 'editor-default-inspector',
  imports: [
    TextInputInspector,
    BooleanInspector,
    ColorInspector,
    VectorInspector,
    EnumInspector,
    NumberRangeInspector,
  ],
  templateUrl: './default-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './default-inspector.scss',
})
export class DefaultInspector {
  /**
   * @description The property object being inspected and edited.
   * @param item The target property from the object being inspected.
   */
  @Input() item!: ITargetProperty;

  /**
   * @description The field's label: a readable name where one is set, else the key.
   * @returns {string} The displayable label for the property.
   */
  get label(): string {
    return LABELS[this.item.key] ?? this.item.key.capitalize();
  }
  /**
   * @description Emits a change event whenever a property value is modified.
   * @event change Emits the new value of the changed property.
   */
  @Output() change = new EventEmitter<
    string | number | boolean | NumberRange | Color
  >();

  /**
   * @description Internal handler to update the property value and emit the change event.
   * @param propertyKey The key of the property being changed.
   * @param value The new value assigned to the property.
   * @private
   */
  private _onPropertyChanged(propertyKey: string, value: any): void {
    if (value instanceof Event) return;
    this.item.value = value;
    this.change.emit(value);
  }

  /**
   * @description Handles value changes for properties that accept string, number, boolean, or NumberRange types.
   * @param property The target object containing the property.
   * @param value The new value.
   */
  onValueChanged(
    property: ITargetObject,
    value: string | number | boolean | NumberRange,
  ): void {
    this._onPropertyChanged(property.key, value);
  }

  /**
   * @description Handles value changes for vector properties (Vector2, Vector3, Vector4).
   * @param property The target object containing the vector property.
   * @param value The new vector value.
   */
  onVectorChanged(
    property: ITargetObject,
    value: Vector4 | Vector3 | Vector2,
  ): void {
    this._onPropertyChanged(property.key, value);
  }

  /**
   * @description Handles value changes for color properties.
   * @param property The target object containing the color property.
   * @param value The new Color value.
   */
  onColorChanged(property: ITargetObject, value: Color): void {
    this._onPropertyChanged(property.key, value);
  }

  /**
   * @description Handles changes when selecting an enum value from a dropdown.
   * @param key The key of the enum property.
   * @param menuItem The selected dropdown item.
   */
  protected onEnumChange(key: string, menuItem: DropdownItem) {
    this._onPropertyChanged(key, menuItem.value);
  }

  /**
   * @description Handles changes from a number range inspector.
   * @param item The target property associated with the range.
   * @param $event The event containing the new range value.
   */
  protected onRangeChange(item: ITargetProperty, $event: NumberRange) {
    this._onPropertyChanged(item.key, $event.value);
  }
}