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
  @Input() item!: ITargetProperty;

  /** The field's label: a readable name where one is set, else the key. */
  get label(): string {
    return LABELS[this.item.key] ?? this.item.key.capitalize();
  }
  @Output() change = new EventEmitter<
    string | number | boolean | NumberRange | Color
  >();

  private _onPropertyChanged(propertyKey: string, value: any): void {
    if (value instanceof Event) return;
    this.item.value = value;
    this.change.emit(value);
  }

  onValueChanged(
    property: ITargetObject,
    value: string | number | boolean | NumberRange,
  ): void {
    this._onPropertyChanged(property.key, value);
  }

  onVectorChanged(
    property: ITargetObject,
    value: Vector4 | Vector3 | Vector2,
  ): void {
    this._onPropertyChanged(property.key, value);
  }

  onColorChanged(property: ITargetObject, value: Color): void {
    this._onPropertyChanged(property.key, value);
  }

  protected onEnumChange(key: string, menuItem: DropdownItem) {
    this._onPropertyChanged(key, menuItem.value);
  }

  protected onRangeChange(item: ITargetProperty, $event: NumberRange) {
    this._onPropertyChanged(item.key, $event.value);
  }
}
