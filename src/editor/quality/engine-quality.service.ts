import { inject, Injectable, signal } from '@angular/core';
import { QualityOverrides, RenderPipelineSettings, RenderQuality, Scene } from 'omega-game-engine';
import { SceneQuality, SceneQualityKey } from '@editor/quality/quality-model';
import { SceneQualitySnapshot } from '@editor/quality/scene-quality-snapshot';
import { PreviewQuality } from '@editor/quality/preview-quality';
import { SceneQualityEditor } from '@editor/quality/scene-quality-editor';
import { EditorService } from '@editor/core/editor.service';
import { EditorSettingsService } from '@editor/core/editor.settings';

/** Whose quality the window shows: the editor's view, the open scene's own, or a project profile's. */
export type QualityMode = 'preview' | 'scene' | 'profile';

/**
 * The Engine Quality window's state and actions. The preview lives in the
 * editor's settings (this browser) and reaches the engine through
 * EditorService; the scene's values are read from and written to the scene,
 * and saved with it.
 * @injectable
 */
@Injectable({ providedIn: 'root' })
export class EngineQualityService {
  /** The window's tab. */
  readonly mode = signal<QualityMode>('preview');
  private editor = inject(EditorService);
  private settings = inject(EditorSettingsService);
  /** Each scene's quality as it was when it was opened, for Reset. */
  private snapshots = new WeakMap<Scene, SceneQualitySnapshot>();

  /**
   * Constructs the EngineQualityService.
   * Subscribes to scene load events to initialize quality snapshots for each scene.
   */
  constructor() {
    // Created with the editor (editor.ts), so this is each scene as it was opened.
    this.editor.onSceneLoaded.subscribe((scene: Scene) => this.snapshot(scene));
  }

  /**
   * Gets the currently active scene in the editor.
   * @returns {Scene | null} The active scene, or null if none is loaded.
   */
  get scene(): Scene | null {
    return this.editor.scene ?? null;
  }

  // ---- Preview ----

  /**
   * Gets the current quality overrides set in the editor's preview settings.
   * @returns {QualityOverrides} The current preview quality overrides.
   */
  get preview(): QualityOverrides {
    return this.settings.settings.preview;
  }

  /**
   * Sets a specific quality override in the preview settings.
   * @param {K extends keyof QualityOverrides} key The property key of QualityOverrides to modify.
   * @param {QualityOverrides[K] | undefined} value The new value for the specified key.
   */
  setPreview<K extends keyof QualityOverrides>(key: K, value: QualityOverrides[K] | undefined): void {
    const next = { ...this.preview, [key]: value };
    this.settings.settings.preview = PreviewQuality.clean(next);
    this.settings.apply();
  }

  /**
   * Applies a predefined rendering quality preset to the preview settings.
   * @param {RenderQuality} q The quality preset to apply.
   */
  applyPreviewPreset(q: RenderQuality): void {
    // Not in presets: kept as they were.
    const { treeDensity, particleDensity, softParticles } = this.preview;
    this.settings.settings.preview = PreviewQuality.clean({ ...PreviewQuality.preset(q), treeDensity, particleDensity, softParticles });
    this.settings.apply();
  }

  /**
   * Resets all preview quality overrides to their default state.
   */
  resetPreview(): void {
    this.settings.settings.preview = {};
    this.settings.apply();
  }

  /**
   * Copies the current preview quality settings into the active scene's data,
   * and then clears the preview settings.
   */
  copyPreviewToScene(): void {
    const scene = this.scene;
    if (!scene) return;
    this.snapshot(scene);
    SceneQualityEditor.copyPreview(scene, this.preview);
    this.resetPreview();
  }

  // ---- Scene ----

  /**
   * Reads the current quality settings stored within the active scene.
   * @returns {SceneQuality | null} The scene quality settings, or null if no scene is active.
   */
  readScene(): SceneQuality | null {
    return this.scene ? SceneQualityEditor.read(this.scene) : null;
  }

  /**
   * Sets a specific quality value within the active scene, saving the change.
   * @param {SceneQualityKey} key The key identifying the quality setting to change.
   * @param {number | boolean} value The new value for the setting.
   */
  setScene(key: SceneQualityKey, value: number | boolean): void {
    const scene = this.scene;
    if (!scene) return;
    this.snapshot(scene);
    SceneQualityEditor.write(scene, key, value);
  }

  /**
   * Applies a predefined rendering quality preset directly to the active scene.
   * @param {RenderQuality} q The quality preset to apply to the scene.
   */
  applyScenePreset(q: RenderQuality): void {
    const scene = this.scene;
    if (!scene) return;
    this.snapshot(scene);
    SceneQualityEditor.applyPreset(scene, q);
  }

  /**
   * Suggests a rendering quality preset based on the editor's detected graphics capabilities (GL context).
   * @returns {RenderQuality} The suggested quality preset.
   */
  suggestedQuality(): RenderQuality {
    return RenderPipelineSettings.suggestedQuality(this.editor.gl ?? undefined);
  }

  /**
   * Resets the active scene's quality settings back to the state they were in when the scene was initially loaded.
   */
  resetScene(): void {
    const scene = this.scene, snap = scene && this.snapshots.get(scene);
    snap?.restore();
  }

  /**
   * Notes the scene's current quality values before any modification, creating or extending a snapshot.
   * This is called before any write operation to ensure a rollback point exists.
   * @param {Scene} scene The scene instance to snapshot.
   */
  private snapshot(scene: Scene): void {
    const snap = this.snapshots.get(scene);
    if (snap) snap.extend();
    else this.snapshots.set(scene, new SceneQualitySnapshot(scene));
  }
}