import { Component, Input, inject, ChangeDetectionStrategy } from "@angular/core";
import { EditorResourceLoader } from "@editor/services/editor-resource-loader.service";
import {
  Color,
  NumberRange,
  Texture,
  TextureFilterMode,
  TextureWrapMode,
} from "omega-game-engine";
import { InpectorTogglePanel } from "../../components/inpector-toggle-panel/inpector-toggle-panel";
import {
  ITargetProperty,
  ObjectInspector,
} from "../object-inspector/object-inspector";
import { DefaultInspector } from "../default-inspector/default-inspector";
import { EnumInspector } from "../enum-inspector/enum-inspector";
import { DropdownItem } from "src/app/components/dropdown/dropdown";
import { scoped } from '../../../i18n/i18n';

/**
 * @description Translation scope for the Texture Inspector component.
 * @type {string}
 */
const tr = scoped('editor.inspectors.texture_inspector');

/**
 * @class TextureInspector
 * @description Inspector component responsible for displaying and allowing modification of Texture properties
 * on a selected object within the editor. It extends ObjectInspector to leverage existing inspector logic.
 * @extends ObjectInspector
 * @property {Component}
 */
@Component({
  selector: "editor-texture-inspector",
  imports: [
    InpectorTogglePanel,
    ObjectInspector,
    DefaultInspector,
    EnumInspector,
  ],
  templateUrl: "./texture-inspector.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./texture-inspector.scss",
})
export class TextureInspector extends ObjectInspector {
  /**
   * @description Translation object instance.
   * @type {string}
   */
  protected readonly tr = tr;

  /**
   * @description Gets the Texture object associated with the currently selected object's property.
   * @returns {Texture | undefined} The Texture object, or undefined if not selected.
   */
  get texture() {
    return this._selectedObject?.property as Texture;
  }

  /**
   * @description Injected service responsible for loading editor resources.
   * @type {EditorResourceLoader}
   */
  private resourceLoader = inject(EditorResourceLoader);

  /**
   * @description A URL an <img> can show for this texture (not the saved asset:// URI).
   * @returns {string} The preview URL for the texture, or an empty string if not available.
   */
  get previewUrl(): string {
    return this.resourceLoader.previewUrl(this.texture?.textureUri) ?? '';
  }

  /**
   * @constructor
   * @description Initializes the TextureInspector, setting up enum mappings and defining properties that should be denied editing.
   */
  constructor() {
    super();
    this._enums["minFilter"] = this.convertEnumToObject(TextureFilterMode);
    this._enums["magFilter"] = this.convertEnumToObject(TextureFilterMode);
    this._enums["wrapS"] = this.convertEnumToObject(TextureWrapMode);
    this._enums["wrapT"] = this.convertEnumToObject(TextureWrapMode);
    this.denyProperties.push(
      "isLoading",
      "isLoaded",
      "image",
      "textureUri",
      "minFilter",
      "magFilter",
      "wrapS",
      "wrapT",
    );
  }

  /**
   * @method ngOnInit
   * @description Lifecycle hook for initialization.
   */
  ngOnInit() {}

  /**
   * @method onDefaultChanged
   * @description Handles changes made to properties using the default inspector controls.
   * @param {ITargetProperty} targetProperty The property being modified.
   * @param {string | number | boolean | NumberRange | Color} $event The new value for the property.
   * @returns {void}
   */
  onDefaultChanged(
    targetProperty: ITargetProperty,
    $event: string | number | boolean | NumberRange | Color,
  ) {
    if ($event instanceof Event) return;
    this.texture[targetProperty.key] = $event;
    if (Object.keys(this._enums).includes(targetProperty.key)) {
      this.texture.rebuild();
    }
  }

  /**
   * @method onTextureEnumChange
   * @description Handles changes made to texture wrap or filter modes via dropdown menus.
   * @param {"wrap" | "filter"} key Specifies whether the change relates to wrapping or filtering.
   * @param {DropdownItem} menuItem The selected dropdown item containing the new value.
   * @returns {void}
   */
  protected onTextureEnumChange(
    key: "wrap" | "filter",
    menuItem: DropdownItem,
  ) {
    if (key === "filter") {
      this.texture.setMagFilter(+menuItem.value);
      this.texture.setMinFilter(+menuItem.value);
    } else {
      this.texture.setWrapS(+menuItem.value);
      this.texture.setWrapT(+menuItem.value);
    }
    this.texture.setTextureParameters();
    this.editorService.requestCanvasResize();
  }
}