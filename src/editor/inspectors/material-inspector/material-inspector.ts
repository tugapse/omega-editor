import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { DefaultInspector } from '../default-inspector/default-inspector';
import {
  ITargetProperty,
  ObjectInspector,
} from '../object-inspector/object-inspector';
import { Color, ColorMaterial, GraphMaterial, UnlitMaterial, NumberRange, ResourceHandle, Resources, Texture } from 'omega-game-engine';
import { GraphMaterialFields } from '@editor/shader-graph/material/graph-material-fields';
import { MaterialAssetBar } from '@editor/materials/asset-bar/material-asset-bar';
import { TextureSlot } from '../texture-slot/texture-slot';
import { MISSING_TEXTURE_URI, TextureChoice } from '@editor/assets/texture-refs';
import { TextureInspector } from '../texture-inspector/texture-inspector';
import { scoped } from '../../../i18n/i18n';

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
  }

  /**
   * @method textureOf
   * @description Retrieves the Texture object associated with a given key from the material.
   * @param {string} key - The texture property key.
   * @returns {Texture | null} The texture if found, otherwise null.
   */
  textureOf(key: string): Texture | null {
    const value = (this._material as any)?.[key];
    return value instanceof Texture ? value : null;
  }

  /**
   * @private
   * @static held - A WeakMap used to track texture resources held by this inspector instance for a specific material.
   * This prevents resource leaks by allowing the inspector to release previously held textures.
   */
  private static held = new WeakMap<object, Map<string, ResourceHandle<Texture>>>();

  /**
   * @method onTextureSelected
   * @description Assigns a chosen texture to a specific material key.
   * It acquires the texture resource, releases any previously held texture for that slot, updates the material, and reloads properties.
   * @param {string} key - The texture slot key.
   * @param {TextureChoice | null} choice - The choice object containing the texture URI or null for missing.
   * @returns {Promise<void>} A promise that resolves when the texture has been successfully assigned.
   */
  async onTextureSelected(key: string, choice: TextureChoice | null) {
    const uri = choice?.uri ?? MISSING_TEXTURE_URI;
    try {
      const handle = await Resources.for(this.editorService.gl).textures.acquire(uri);
      let slots = MaterialInspector.held.get(this._material);
      if (!slots) MaterialInspector.held.set(this._material, (slots = new Map()));
      slots.get(key)?.release(); // the texture this slot showed before
      slots.set(key, handle);
      (this._material as any)[key] = handle.value;
      this.loadProperties();
      this.updateScene();
    } catch (error) {
      console.error(`[MaterialInspector] Could not load texture ${uri}`, error);
    }
  }

  /**
   * @method onDefaultChanged
   * @description Handles changes to standard, non-texture properties of the material.
   * @param {ITargetProperty} item - The property being changed.
   * @param {string | number | boolean | NumberRange | Color} value - The new value for the property.
   */
  onDefaultChanged(
    item: ITargetProperty,
    value: string | number | boolean | NumberRange | Color,
  ) {
    if (value instanceof Event) return;

    this._material[item.key] = value;
  }
}