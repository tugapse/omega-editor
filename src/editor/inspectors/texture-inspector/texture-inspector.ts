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

const tr = scoped('editor.inspectors.texture_inspector');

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
  protected readonly tr = tr;

  get texture() {
    return this._selectedObject?.property as Texture;
  }

  private resourceLoader = inject(EditorResourceLoader);

  /** A URL an <img> can show for this texture (not the saved asset:// URI). */
  get previewUrl(): string {
    return this.resourceLoader.previewUrl(this.texture?.textureUri) ?? '';
  }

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

  ngOnInit() {}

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
