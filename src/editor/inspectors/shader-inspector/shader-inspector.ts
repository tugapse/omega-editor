import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import {
  Color,
  NumberRange,
  GraphShader,
  GraphUnlitShader,
  Shader,
  ShaderSources,
} from 'omega-game-engine';
import { DefaultInspector } from '../default-inspector/default-inspector';
import { MaterialInspector } from '../material-inspector/material-inspector';
import {
  ITargetProperty,
  ObjectInspector,
} from '../object-inspector/object-inspector';
import {
  DropdownItem,
  DropdownComponent,
} from 'src/app/components/dropdown/dropdown';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.shader_inspector');

/**
 * @description Component responsible for inspecting and editing properties of a Shader object.
 * It provides dropdowns to select specific shader source files (fragment and vertex)
 * and displays all editable properties of the Shader instance.
 */
@Component({
  selector: 'editor-shader-inspector',
  imports: [
    MaterialInspector,
    InpectorTogglePanel,
    DefaultInspector,
    ObjectInspector,
    DropdownComponent,
  ],
  templateUrl: './shader-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './shader-inspector.scss',
})
export class ShaderInspector extends ObjectInspector {
  /**
   * @private
   * @description Translation object for localized strings within the inspector.
   */
  protected readonly tr = tr;

  /**
   * @private
   * @description The Shader object being inspected.
   */
  _shader!: Shader;

  /** A shader graph's shader takes its sources from the graph: no source to pick. */
  get isGraph(): boolean {
    return this._shader instanceof GraphShader || this._shader instanceof GraphUnlitShader;
  }

  /**
   * @private
   * @description List of available fragment shader source files for selection.
   */
  _shaderFraList: DropdownItem[] = [];
  /**
   * @private
   * @description List of available vertex shader source files for selection.
   */
  _shaderVertList: DropdownItem[] = [];

  /**
   * @description Getter for the currently selected fragment shader source file.
   * @returns {DropdownItem | undefined} The selected fragment shader item.
   */
  get selectedFrag() {
    return this._shaderFraList.find((f) => f.value == this._shader.fragUri);
  }
  /**
   * @description Getter for the currently selected vertex shader source file.
   * @returns {DropdownItem | undefined} The selected vertex shader item.
   */
  get selectedVert() {
    return this._shaderVertList.find((f) => f.value == this._shader.vertexUri);
  }

  /**
   * @description Setter for the Shader object. When set, it initializes the inspector,
   * loads properties, and populates the available shader source file dropdowns.
   * @param {Shader} value The Shader object to inspect.
   */
  /** Properties the inspector around this one already shows (a renderer shows the material). */
  @Input() set hidden(keys: string[]) {
    this._hidden = keys;
    if (this._shader) this.loadProperties();
  }
  private _hidden: string[] = [];

  protected override isPropertyValid(key: string): boolean {
    return !this._hidden.includes(key) && super.isPropertyValid(key);
  }

  @Input() set shader(value: Shader) {
    this._shader = value;
    this._selectedObject = {
      key: value.className,
      type: 'shader',
      property: value,
    };
    // A graph shader's binding is its own working state, not a setting.
    if (this.isGraph && !this.denyProperties.includes('binding')) this.denyProperties = [...this.denyProperties, 'binding'];
    this.loadProperties();
    const ignored = ['handle', 'entity', 'entity_picker', 'retro'];
    const debug = false;

    const fragKeys = Object.keys(ShaderSources.frag);
    this._shaderFraList = fragKeys
      .filter(
        (e) =>
          !(ShaderSources.frag as any)[e].includes('/tools/') &&
          !(ShaderSources.frag as any)[e].includes('/functions/') &&
          !ignored.includes(e),
      )
      .map((key) => ({
        key,
        value: (ShaderSources.frag as any)[key],
      }));
    const vertKeys = Object.keys(ShaderSources.vertex);

    this._shaderVertList = vertKeys
      .filter(
        (e) =>
          !(ShaderSources.vertex as any)[e].includes('/functions/') &&
          !ignored.includes(e),
      )
      .map((key) => ({
        key,
        value: (ShaderSources.vertex as any)[key],
      }));
  }
  /**
   * @description Getter for the Shader object.
   * @returns {Shader | undefined} The Shader object.
   */
  get shader() {
    return this._shader;
  }

  /**
   * @description Constructs the ShaderInspector, overriding the base class constructor
   * to explicitly deny editing of URI properties.
   */
  constructor() {
    super();
    this.denyProperties.push('fragUri', 'vertexUri');
  }

  /**
   * @description Overrides the base method to load properties specific to the Shader object.
   * It filters properties based on validity and creates ViewModel representations.
   */
  protected override loadProperties(): void {
    if (!this._selectedObject?.property) {
      this._properties = [];
      return;
    }

    const object = this._selectedObject.property;
    this._properties = Object.keys(object)
      .filter((key) => this.isPropertyValid(key))
      .map((key) => super.createPropertyViewModel(key, object[key]))
      .filter((p) => !!p.key);
  }

  /**
   * @description Handles changes made to a target property within the inspector UI.
   * Updates the corresponding property on the Shader object.
   * @param {ITargetProperty} item The property item that changed.
   * @param {string | number | boolean | NumberRange | Color} value The new value.
   */
  onDefaultChanged(
    item: ITargetProperty,
    value: string | number | boolean | NumberRange | Color,
  ) {
    if (value instanceof Event) return;
    this._shader[item.key] = value;
  }

  /**
   * @description Handles selection changes for either the fragment or vertex shader URI.
   * Updates the Shader object with the new URI and triggers a recompile.
   * @param {number} shaderIndex Index indicating whether fragment (0) or vertex (1) was selected.
   * @param {DropdownItem} $event The selected dropdown item containing the new URI value.
   */
  onShaderSelected(shaderIndex: number, $event: DropdownItem) {
    const shaderKey = ['fragUri', 'vertexUri'][shaderIndex];
    this._shader[shaderKey] = $event.value;

    this._shader.recompile();
  }
}