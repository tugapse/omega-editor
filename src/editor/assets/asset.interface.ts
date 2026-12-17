/**
 * @description Defines the structure for an asset within the editor's project system.
 * This interface describes how files and folders are represented internally.
 */
export interface IAsset {
  /** Unique identifier for the asset. */
  id: string;
  /** Human-readable name of the asset. */
  name: string;
  /** The virtual path of the asset within the project structure. */
  virtualPath: string;
  /** The type of the asset ('file', 'folder', or a custom type string). */
  type: 'file' | 'folder' | string;
  /** The ID of the project this asset belongs to. */
  projectId: string;
  /** Optional array of child assets (only present if type is 'folder'). */
  children?: IAsset[];
}