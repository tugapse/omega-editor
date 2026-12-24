import { Injectable, signal } from '@angular/core';
import { IProject } from './project.interface';
import { IAsset } from '@editor/assets/asset.interface';

/** What fills the central panel. */
export type CentralView = 'canvas' | 'assets' | 'code' | 'prop';

/**
 * @description Manages the global state of the editor application, including the active project,
 * selected assets, opened files, and the current view state.
 * @template T
 * @extends {Injectable}
 */
@Injectable({
  providedIn: 'root',
})
export class EditorStateService {
  /** The currently active project being edited. */
  public activeProject = signal<IProject | null>(null);
  /** The asset currently selected in the editor view. */
  public selectedAsset = signal<IAsset | null>(null);
  /** A list of assets (files/folders) currently open in the editor workspace. */
  public openedFiles = signal<IAsset[]>([]);
  /** Indicates whether any unsaved changes exist in the current state. */
  public isDirty = signal<boolean>(false);
  /** Defines the primary view displayed in the central panel ('canvas', 'assets', 'code' or the Prop Creator). */
  public centralView = signal<CentralView>('canvas');
  /** Tab of the bottom panel; null until the panel reads the saved choice. */
  public footerTab = signal<'console' | 'assets' | 'animation' | null>(null);
  /** A script path (under Scripts/) that the code editor should open; this is cleared once the script is opened. */
  public requestedScript = signal<string | null>(null);

  /** How many times the scripts were compiled outside the code editor; the scene reloads with them when it changes. */
  public scriptBuilds = signal(0);

  /** A relief recipe asked to open in the terrain inspector (consumed by it). */
  public requestedRelief = signal<{ id: string; path: string } | null>(null);

  /**
   * Shows the scene with a relief recipe to open in the terrain inspector.
   * @param id The recipe's asset id.
   * @param path Its virtual path.
   */
  public openRelief(id: string, path: string): void {
    this.requestedRelief.set({ id, path });
    this.centralView.set('canvas');
  }

  /** A prop asked to open in the Prop Creator (consumed by it). */
  public requestedProp = signal<{ id: string; path: string } | null>(null);

  /**
   * Shows the Prop Creator with a prop.
   * @param id The prop's asset id.
   * @param path Its virtual path.
   */
  public openProp(id: string, path: string): void {
    this.requestedProp.set({ id, path });
    this.centralView.set('prop');
  }

  /**
   * Shows the code editor with the specified script path.
   * @param scriptPath The path to the script file under the Scripts/ directory (e.g., "player.ts").
   */
  public openScript(scriptPath: string): void {
    this.requestedScript.set(scriptPath);
    this.centralView.set('code');
  }

  /**
   * Sets the primary view displayed in the central panel.
   * @param view The view to set ('canvas', 'assets', or 'code').
   */
  public setCentralView(view: CentralView): void {
    this.centralView.set(view);
  }

  /**
   * Sets the currently active project.
   * @param project The project object, or null to clear the active project.
   */
  public setActiveProject(project: IProject | null): void {
    this.activeProject.set(project);
  }

  /**
   * Sets the currently selected asset.
   * @param asset The asset object to select, or null to deselect.
   */
  public setSelectedAsset(asset: IAsset | null): void {
    this.selectedAsset.set(asset);
  }

  /**
   * Replaces the entire list of opened files.
   * @param files An array of IAsset objects representing the new set of opened files.
   */
  public setOpenedFiles(files: IAsset[]): void {
    this.openedFiles.set(files);
  }

  /**
   * Adds a new file to the list of opened files.
   * @param file The asset to add. If the asset is a folder, it is ignored.
   */
  public addOpenedFile(file: IAsset): void {
    if (file.type === 'folder') return;
    this.openedFiles.update((files) => [...files, file]);
  }

  /**
   * Removes a specified file from the list of opened files.
   * @param file The asset to remove. If the selected asset matches the removed file, the selection is updated.
   */
  public removeOpenedFile(file: IAsset): void {
    this.openedFiles.update((files) => files.filter((f) => f.id !== file.id));
    if (this.selectedAsset()?.id === file.id) {
      this.selectedAsset.set(this.openedFiles()[0] || null);
    }
  }

  /**
   * Updates the dirty state of the editor.
   * @param isDirty True if the state has unsaved changes, false otherwise.
   */
  public setDirty(isDirty: boolean): void {
    this.isDirty.set(isDirty);
  }
}