/** A package of the user's library: assets to put in any of their projects. */
export interface PackageResponse {
  id: string;
  name: string;
  description: string | null;
  /** 1, 2, 3…: goes up every time its files change. */
  version: number;
  /** The project its files last came from (it may be gone). */
  sourceProjectId: string | null;
  fileCount: number;
  /** How many files of each asset type, the most common first. */
  types: Record<string, number>;
  sizeBytes: number;
  /** When its picture was made; null when it has none. */
  thumbnailAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The files of a project a package is made with. */
export interface PackageContentsRequest {
  projectId: string;
  assetIds: string[];
  description?: string;
}

export interface CreatePackageRequest extends PackageContentsRequest {
  name: string;
}

/** A package a project has. */
export interface PackageInstallResponse {
  packageId: string;
  /** The version the project has: the library may have a newer one. */
  version: number;
  /** The name of its folder, under Packages/ and Scripts/Packages/. */
  folder: string;
  installedAt: string;
}

/** What putting a package in a project did. */
export interface PackageInstallResult extends PackageInstallResponse {
  added: number;
  updated: number;
  /** Whether it has scripts, to compile. */
  scripts: boolean;
}
