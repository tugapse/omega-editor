import { inject, Injectable } from '@angular/core';
import { QualityOverrides, RenderPipelineSettings, RenderQuality, Scene } from 'omega-game-engine';
import {
  applyScenePreset, clean, copyPreviewToScene, extendSnapshot, previewPreset, readSceneQuality, restoreSceneQuality, SceneQuality,
  SceneQualityKey, SceneQualitySnapshot, snapshotSceneQuality, writeSceneQuality,
} from '@editor/quality/quality-model';
import { EditorService } from './editor.service';
import { EditorSettingsService } from './editor.settings';

/**
 * The Engine Quality window's state and actions. The preview lives in the
 * editor's settings (this browser) and reaches the engine through
 * EditorService; the scene's values are read from and written to the scene,
 * and saved with it.
 */
@Injectable({ providedIn: 'root' })
export class EngineQualityService {
  private editor = inject(EditorService);
  private settings = inject(EditorSettingsService);
  /** Each scene's quality as it was when it was opened, for Reset. */
  private snapshots = new WeakMap<Scene, SceneQualitySnapshot>();

  constructor() {
    // Created with the editor (editor.ts), so this is each scene as it was opened.
    this.editor.onSceneLoaded.subscribe((scene: Scene) => this.snapshot(scene));
  }

  get scene(): Scene | null {
    return this.editor.scene ?? null;
  }

  // ---- Preview ----

  get preview(): QualityOverrides {
    return this.settings.settings.preview;
  }

  setPreview<K extends keyof QualityOverrides>(key: K, value: QualityOverrides[K] | undefined): void {
    const next = { ...this.preview, [key]: value };
    this.settings.settings.preview = clean(next);
    this.settings.apply();
  }

  applyPreviewPreset(q: RenderQuality): void {
    // Tree density is not in presets: kept as it was.
    const treeDensity = this.preview.treeDensity;
    this.settings.settings.preview = clean({ ...previewPreset(q), treeDensity });
    this.settings.apply();
  }

  resetPreview(): void {
    this.settings.settings.preview = {};
    this.settings.apply();
  }

  /** Takes the preview into the scene, then clears it (the view looks the same). */
  copyPreviewToScene(): void {
    const scene = this.scene;
    if (!scene) return;
    this.snapshot(scene);
    copyPreviewToScene(scene, this.preview);
    this.resetPreview();
  }

  // ---- Scene ----

  readScene(): SceneQuality | null {
    return this.scene ? readSceneQuality(this.scene) : null;
  }

  setScene(key: SceneQualityKey, value: number | boolean): void {
    const scene = this.scene;
    if (!scene) return;
    this.snapshot(scene);
    writeSceneQuality(scene, key, value);
  }

  applyScenePreset(q: RenderQuality): void {
    const scene = this.scene;
    if (!scene) return;
    this.snapshot(scene);
    applyScenePreset(scene, q);
  }

  /** The preset the engine suggests for this machine. */
  suggestedQuality(): RenderQuality {
    return RenderPipelineSettings.suggestedQuality(this.editor.gl ?? undefined);
  }

  /** Back to the scene's values when it was opened. */
  resetScene(): void {
    const scene = this.scene, snap = scene && this.snapshots.get(scene);
    if (scene && snap) restoreSceneQuality(scene, snap);
  }

  /** Notes the scene's values before a change: once per scene, plus terrains made since. */
  private snapshot(scene: Scene): void {
    const snap = this.snapshots.get(scene);
    if (snap) extendSnapshot(snap, scene);
    else this.snapshots.set(scene, snapshotSceneQuality(scene));
  }
}
