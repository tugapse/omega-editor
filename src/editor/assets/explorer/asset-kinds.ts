/**
 * The kinds of project file the editor knows, in one place: extensions, icon,
 * label, default folder and how it opens. The explorer's tables (type by
 * extension, labels, icons, upload folders) are derived from this list.
 *
 * The API derives a type from the extension too (AssetTypes::assetType in
 * omega-api): a kind added here goes there as well, or a file of it uploaded
 * without a type is stored as 'raw'.
 */

/** What opening a file of a kind does. */
export type AssetOpenAction = 'scene' | 'prefab' | 'code' | 'preview' | 'terrain' | 'prop' | 'quality' | 'project' | 'shadergraph' | 'shadernode' | 'cubemap' | 'vscript' | 'animation' | 'place' | 'listen' | 'download';

/** An editor document: a JSON envelope with a format id and version (see editor-document.ts). */
export interface AssetDocumentFormat {
  /** The envelope's `format`, e.g. "omega.relief". */
  id: string;
  /** The version the editor writes; older ones are migrated when read. */
  version: number;
}

/** A kind of project file. */
export interface AssetKind {
  /** The asset type stored by the API ('scene', 'image'…). */
  type: string;
  /** Lowercase extensions without the dot. */
  extensions: string[];
  /** Font Awesome icon class. */
  icon: string;
  /** Key of the readable name in the asset_paths catalog. */
  labelKey: string;
  /** Where uploads made at the project root go ('' or absent: the root). */
  folder?: string;
  /** Plain text (the API rewrites project:// references in these). */
  text?: boolean;
  /** Only the editor reads it: the game never loads it. */
  editorOnly?: boolean;
  /** What opening it does; absent: download. */
  open?: AssetOpenAction;
  /** Set for editor documents. */
  document?: AssetDocumentFormat;
}

/** Every kind, the fallback 'raw' last. */
export const ASSET_KINDS: readonly AssetKind[] = [
  { type: 'scene', extensions: ['scene'], icon: 'fa-film', labelKey: 'type_label.scene', folder: 'Scenes', text: true, open: 'scene' },
  { type: 'prefab', extensions: ['prefab'], icon: 'fa-cubes', labelKey: 'type_label.prefab', text: true, open: 'prefab' },
  { type: 'image', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg'], icon: 'fa-image', labelKey: 'type_label.image', folder: 'Textures', open: 'preview' },
  { type: 'code', extensions: ['ts', 'js'], icon: 'fa-file-code', labelKey: 'type_label.script', folder: 'Scripts', text: true, open: 'code' },
  { type: 'audio', extensions: ['wav', 'mp3', 'ogg', 'flac', 'm4a'], icon: 'fa-headphones', labelKey: 'type_label.audio', folder: 'Audio', open: 'listen' },
  { type: 'model', extensions: ['fbx', 'dae', 'glb', 'gltf', 'obj'], icon: 'fa-cube', labelKey: 'type_label.model', folder: 'Models', open: 'place' },
  { type: 'font', extensions: ['ttf', 'otf', 'woff', 'woff2'], icon: 'fa-font', labelKey: 'type_label.font', folder: 'Fonts' },
  {
    type: 'relief', extensions: ['relief'], icon: 'fa-mountain', labelKey: 'type_label.relief', folder: 'Terrain',
    text: true, editorOnly: true, open: 'terrain', document: { id: 'omega.relief', version: 1 },
  },
  {
    // The recipe; the baked .prop.bin beside it is what the game reads (stored as raw).
    type: 'prop', extensions: ['prop'], icon: 'fa-tree', labelKey: 'type_label.prop', folder: 'Props',
    text: true, editorOnly: true, open: 'prop', document: { id: 'omega.prop', version: 1 },
  },
  {
    // The game gets the profiles in game.json, not the file.
    type: 'quality', extensions: ['quality'], icon: 'fa-gauge-high', labelKey: 'type_label.quality', folder: 'Settings',
    text: true, editorOnly: true, open: 'quality', document: { id: 'omega.quality', version: 1 },
  },
  {
    // 2D or 3D and the sorting layers; the game gets them in game.json, not the file.
    type: 'project', extensions: ['project'], icon: 'fa-sliders', labelKey: 'type_label.project', folder: 'Settings',
    text: true, editorOnly: true, open: 'project', document: { id: 'omega.project', version: 1 },
  },
  {
    // The nodes; the compiled .shader.json beside it is what the game reads (stored as text).
    type: 'shadergraph', extensions: ['shadergraph'], icon: 'fa-diagram-project', labelKey: 'type_label.shadergraph', folder: 'Shaders',
    text: true, editorOnly: true, open: 'shadergraph', document: { id: 'omega.shadergraph', version: 1 },
  },
  {
    // A node the user wrote for shader graphs: its ports and GLSL. Graphs compile it in; the game never reads it.
    type: 'shadernode', extensions: ['shadernode'], icon: 'fa-puzzle-piece', labelKey: 'type_label.shadernode', folder: 'Shaders',
    text: true, editorOnly: true, open: 'shadernode', document: { id: 'omega.shadernode', version: 1 },
  },
  {
    // A visual script graph; compiled in memory into Build/scripts.js.
    type: 'vscript', extensions: ['vscript'], icon: 'fa-code-branch', labelKey: 'type_label.vscript', folder: 'Scripts',
    text: true, editorOnly: true, open: 'vscript', document: { id: 'omega.vscript', version: 1 },
  },
  {
    // A clip made in the Animation panel; Animators in the game read it as it is.
    type: 'animation', extensions: ['anim'], icon: 'fa-person-running', labelKey: 'type_label.animation', folder: 'Animations',
    text: true, open: 'animation', document: { id: 'omega.anim', version: 1 },
  },
  // One material shared by the objects drawn with it; the game reads it as it is.
  { type: 'material', extensions: ['mat'], icon: 'fa-palette', labelKey: 'type_label.material', folder: 'Materials', text: true },
  {
    // Six images, each on a named side; the game reads it as it is.
    type: 'cubemap', extensions: ['cubemap'], icon: 'fa-dice-d6', labelKey: 'type_label.cubemap', folder: 'Textures',
    text: true, open: 'cubemap', document: { id: 'omega.cubemap', version: 1 },
  },
  { type: 'text', extensions: ['json', 'txt', 'md', 'glsl', 'vert', 'frag', 'mtl'], icon: 'fa-file-lines', labelKey: 'type_label.text', text: true },
  { type: 'raw', extensions: [], icon: 'fa-file', labelKey: 'type_label.file' },
];

/** Folders are not files, but the explorer shows them with a label and icon too. */
export const FOLDER_KIND: AssetKind = { type: 'folder', extensions: [], icon: 'fa-folder', labelKey: 'type_label.folder' };

const BY_TYPE = new Map<string, AssetKind>([...ASSET_KINDS, FOLDER_KIND].map((k) => [k.type, k]));
const BY_EXTENSION = new Map<string, AssetKind>(ASSET_KINDS.flatMap((k) => k.extensions.map((e) => [e, k] as const)));
const RAW = BY_TYPE.get('raw')!;

/** Finds the kind of an asset. */
export class AssetKinds {
  /**
   * The kind of a type; unknown types are 'raw'.
   * @param type The asset type.
   * @returns The kind.
   */
  static ofType(type: string): AssetKind {
    return BY_TYPE.get(type) ?? RAW;
  }

  /**
   * The kind of an extension; unknown extensions are 'raw'.
   * @param extension Lowercase extension without the dot.
   * @returns The kind.
   */
  static ofExtension(extension: string): AssetKind {
    return BY_EXTENSION.get(extension) ?? RAW;
  }
}

