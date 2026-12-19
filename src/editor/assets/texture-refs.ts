import { BuiltinTextures, BuiltinTextureUrls } from 'omega-game-engine';
import { scoped } from '../../i18n/i18n';

const tr = scoped('editor.scene.texture_refs');

/**
 * Texture references used by the editor.
 *
 * - Project textures are stored in scenes as `asset://<assetId>` and loaded by
 *   EditorResourceLoader (download with the JWT). The editor ships no textures
 *   of its own: user content lives in the project (see the API's templates).
 * - Engine built-ins are `builtin://white|black|normal|missing`.
 */

/**
 * The URI prefix used to identify project assets within the editor scene.
 * @type {string}
 */
export const ASSET_URI_PREFIX = 'asset://';

/**
 * Drag-and-drop MIME type carrying an asset ({ id, name, type }).
 * @type {string}
 */
export const OMEGA_ASSET_DRAG_TYPE = 'application/x-omega-asset';

/**
 * Shown in an empty texture slot, like Unity's magenta "missing" texture.
 * @type {string}
 */
export const MISSING_TEXTURE_URI: string = BuiltinTextures.missing;

/**
 * Represents an asset that has been dragged into the editor.
 */
export interface DraggedAsset {
  /** The unique identifier of the asset. */
  id: string;
  /** The display name of the asset. */
  name: string;
  /** The type of the asset. */
  type: string;
}

/**
 * Represents a selectable texture choice, either from the project or engine built-ins.
 */
export interface TextureChoice {
  /** URI saved in the scene: `asset://<id>`, `builtin://<name>` or `rendertexture://<camera texture>`. */
  uri: string;
  /** The human-readable name of the texture. */
  name: string;
  /** URL usable in an <img> for the picker thumbnail (built-ins only). */
  previewUrl?: string;
}

/** References to texture assets. */
export class TextureRefs {
  /**
   * Converts an asset ID into its corresponding asset URI format.
   * @param {string} assetId The ID of the asset.
   * @returns {string} The full asset URI.
   */
  static uri(assetId: string): string {
    return ASSET_URI_PREFIX + assetId;
  }

  /**
   * Extracts the asset ID from a given URI.
   * @param {string | undefined | null} uri The URI string to parse.
   * @returns {string | null} The asset ID if the URI starts with the asset prefix, otherwise null.
   */
  static assetId(uri: string | undefined | null): string | null {
    return uri?.startsWith(ASSET_URI_PREFIX) ? uri.slice(ASSET_URI_PREFIX.length) : null;
  }

  /**
   * Checks if a given asset object qualifies as a 2D texture asset.
   * @param { { type?: string; assetType?: string; name?: string; filename?: string; mimeType?: string } } asset The asset object to check.
   * @returns {boolean} True if the asset is recognized as a texture, false otherwise.
   */
  static isTexture(asset: { type?: string; assetType?: string; name?: string; filename?: string; mimeType?: string }): boolean {
    // Pictures of skies: the browser cannot read them.
    if (/\.hdr$/i.test(asset.filename ?? asset.name ?? '')) return false;
    const type = asset.assetType ?? asset.type;
    if (type === 'image' || type === 'texture') return true;
    if (asset.mimeType?.startsWith('image/')) return true;
    const ext = (asset.filename ?? asset.name ?? '').split('.').pop()?.toLowerCase() ?? '';
    return IMAGE_EXTENSIONS.includes(ext);
  }

  /**
   * Generates a readable name for a texture URI.
   * If the URI is null/undefined, returns the 'none' string. If it's the missing texture, returns 'none'.
   * If it starts with 'builtin://', it returns the built-in name. Otherwise, it returns the last path segment.
   * @param {string | undefined | null} uri The texture URI.
   * @returns {string} The display name of the texture.
   */
  static displayName(uri: string | undefined | null): string {
    if (!uri) return tr('info.none');
    if (uri === MISSING_TEXTURE_URI) return tr('info.none');
    if (uri.startsWith('builtin://')) return uri.slice('builtin://'.length);
    return uri.split('/').pop() || uri;
  }
}

/** List of common image file extensions recognized as valid 2D textures. */
const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'];

/**
 * Engine built-in textures, always available in the picker.
 * @type {TextureChoice[]}
 */
export const BUILTIN_TEXTURES: TextureChoice[] = [
  BuiltinTextures.white,
  BuiltinTextures.black,
  BuiltinTextures.normal,
].map((uri) => ({ uri, name: TextureRefs.displayName(uri), previewUrl: BuiltinTextureUrls.of(uri) ?? uri }));

