import { Injectable, signal } from '@angular/core';
import { IProject } from '../interfaces/project.interface';
import { IAsset } from '../interfaces/asset.interface';

@Injectable({
  providedIn: 'root',
})
export class EditorStateService {
  public activeProject = signal<IProject | null>(null);
  public selectedAsset = signal<IAsset | null>(null);
  public openedFiles = signal<IAsset[]>([]);
  public isDirty = signal<boolean>(false);
  public centralView = signal<'canvas' | 'assets' | 'code'>('canvas');
  /** Tab of the bottom panel; null until the panel reads the saved choice. */
  public footerTab = signal<'console' | 'assets' | null>(null);
  /** A script (path under Scripts/) the code editor should open; it clears this once open. */
  public requestedScript = signal<string | null>(null);

  /** Shows the code editor with that script (path under Scripts/, e.g. "player.ts"). */
  public openScript(scriptPath: string): void {
    this.requestedScript.set(scriptPath);
    this.centralView.set('code');
  }

  public setCentralView(view: 'canvas' | 'assets' | 'code'): void {
    this.centralView.set(view);
  }

  public setActiveProject(project: IProject | null): void {
    this.activeProject.set(project);
  }

  public setSelectedAsset(asset: IAsset | null): void {
    this.selectedAsset.set(asset);
  }

  public setOpenedFiles(files: IAsset[]): void {
    this.openedFiles.set(files);
  }

  public addOpenedFile(file: IAsset): void {
    if (file.type === 'folder') return;
    this.openedFiles.update((files) => [...files, file]);
  }

  public removeOpenedFile(file: IAsset): void {
    this.openedFiles.update((files) => files.filter((f) => f.id !== file.id));
    if (this.selectedAsset()?.id === file.id) {
      this.selectedAsset.set(this.openedFiles()[0] || null);
    }
  }

  public setDirty(isDirty: boolean): void {
    this.isDirty.set(isDirty);
  }
}
