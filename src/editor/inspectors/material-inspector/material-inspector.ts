import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { DefaultInspector } from '../default-inspector/default-inspector';
import {
  ITargetProperty,
  ObjectInspector,
} from '../object-inspector/object-inspector';
import { Color, ColorMaterial, GraphMaterial, UnlitMaterial, NumberRange, Texture } from 'omega-game-engine';
import { GraphMaterialFields } from '@editor/shader-graph/material/graph-material-fields';
import { MaterialAssetBar } from '@editor/materials/asset-bar/material-asset-bar';
import { MaterialTextures } from './material-textures';
import { TextureSlot } from '../texture-slot/texture-slot';
import { TextureChoice } from '@editor/assets/texture-refs';
import { TextureInspector } from '../texture-inspector/texture-inspector';
import { scoped } from '../../../i18n/i18n';
import { InspectorLayout, InspectorLayouts, InspectorRow } from '../inspector-spec/inspector-layout';
import { SpecRow } from '../inspector-spec/spec-row/spec-row';
import { SettingsTarget } from '../settings/settings-target';

const tr = scoped('editor.inspectors.material_inspector');

/**
 * @component
 * @description
 * Inspector component responsible for editing the properties of a ColorMaterial.
 * It manages standard material properties and provides specialized handling for texture slots.
 */
@Component({
  selector: 'editor-material-inspector',
  imports: [
    DefaultInspector,
    InpectorTogglePanel,
    ObjectInspector,
    TextureInspector,
    TextureSlot,
    GraphMaterialFields,
    MaterialAssetBar,
    SpecRow,
  ],
  templateUrl: './material-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './material-inspector.scss',
})
export class MaterialInspector extends ObjectInspector {
  /**
   * @property {string} tr - Translation scope for the inspector.
   */
  protected readonly tr = tr;

  /**
   * @input material - The ColorMaterial instance to be inspected and edited.
   * @param {ColorMaterial} value - The material object.
   */
  @Input() set material(value: ColorMaterial) {
    this._selectedObject = {
      key: value.className,
      type: 'material',
      property: value,
    };
    this._material = value;
    this.loadProperties();
  }

  /**
   * @property {ColorMaterial} _material - The currently selected material instance.
   */
  _material!: ColorMaterial;

  /** The fields as the material's inspector attributes lay them out. */
  protected layout: InspectorLayout<ITargetProperty> = { description: '', rows: [] };
  /** What a slider row sets. */
  protected target = new SettingsTarget(() => this._material);

  /** The material, when a shader graph draws it. */
  get graphMaterial(): GraphMaterial | null {
    return this._material instanceof GraphMaterial ? this._material : null;
  }

  /** Materials that can be saved as a file: those of meshes (not skies, not water). */
  get fileable(): boolean {
    return this._material instanceof UnlitMaterial;
  }

  /** A graph material's fields the graph does not use, or shows its own way. */
  private static readonly GRAPH_HIDDEN = ['graph', 'graphUri', 'values', 'textures', 'uvScale', 'uvOffset', 'normalMapStrength'];

  /**
   * @property {string[]} textureKeys - An array of keys corresponding to texture properties in the material.
   */
  textureKeys: string[] = [];

  /**
   * @method loadProperties
   * @description Loads the properties of the selected material, separating standard properties from texture properties.
   * It also determines all relevant texture keys based on saved data and current properties.
   */
  protected override loadProperties(): void {
    if (!this._selectedObject?.property) {
      this._properties = [];
      return;
    }

    const object = this._selectedObject.property;
    const graph = object instanceof GraphMaterial;
    const properties = Object.keys(object)
      .filter((key) => this.isPropertyValid(key) && key !== 'assetUri' && !(graph && MaterialInspector.GRAPH_HIDDEN.includes(key)))
      .map((key) => super.createPropertyViewModel(key, object[key]))
      .filter((p) => !!p.key);
    // Empty slots are not own properties, so read the keys the material saves.
    const saved = Object.keys((object as ColorMaterial).toJsonObject?.() ?? {});
    const texKeys = new Set([
      ...saved.filter((k) => /Tex$/.test(k)),
      ...properties.filter((p) => p.type === 'texture').map((p) => p.key),
    ]);
    this.textureKeys = graph ? [] : [...texKeys];
    this._properties = properties.filter((p) => p.type !== 'texture');
    this.layout = InspectorLayouts.of(object, this._properties);
  }

  /**
   * @method textureOf
   * @description Retrieves the Texture object associated with a given key from the material.
   * @param {string} key - The texture property key.
   * @returns {Texture | null} The texture if found, otherwise null.
   */
  textureOf(key: string): Texture | null {
    return this._material ? MaterialTextures.of(this._material, key) : null;
  }

  /**
   * @method onTextureSelected
   * @description Assigns a chosen texture to a specific material key.
   * It acquires the texture resource, releases any previously held texture for that slot, updates the material, and reloads properties.
   * @param {string} key - The texture slot key.
   * @param {TextureChoice | null} choice - The choice object containing the texture URI or null for missing.
   * @returns {Promise<void>} A promise that resolves when the texture has been successfully assigned.
   */
  async onTextureSelected(key: string, choice: TextureChoice | null) {
    try {
      await MaterialTextures.set(this.editorService.gl, this._material, key, choice);
      this.loadProperties();
      this.updateScene();
    } catch (error) {
      console.error(`[MaterialInspector] Could not load texture ${choice?.uri}`, error);
    }
  }

  /**
   * @method onDefaultChanged
   * @description Handles changes to standard, non-texture properties of the material.
   * @param {ITargetProperty} item - The property being changed.
   * @param {string | number | boolean | NumberRange | Color} value - The new value for the property.
   */
  onDefaultChanged(
    row: InspectorRow<ITargetProperty>,
    value: string | number | boolean | NumberRange | Color,
  ) {
    if (value instanceof Event || row.readOnly) return;

    this._material[row.item.key] = InspectorLayouts.clamp(row, value);
  }
}