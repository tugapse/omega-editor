import { EventEmitter } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  EngineQuality, QUALITY_PRESETS, RenderQuality, Scene, SceneEntity, ShadowMapSize, TerrainBehaviour,
  TerrainGrassBehaviour, TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { EditorSettings } from '@editor/core/editor-settings';
import { EditorService } from '@editor/core/editor.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { EngineQualityService } from '@editor/quality/engine-quality.service';
import { WindowService } from '@editor/shell/window/window.service';
import { PreviewQuality } from 'src/editor/quality/preview-quality';
import { SceneQualityEditor } from 'src/editor/quality/scene-quality-editor';
import { EngineQualityWindow } from '@editor/quality/engine-quality-window/engine-quality-window';

const gl = {} as WebGL2RenderingContext;

/**
 * A scene with two terrains, each with grass and trees.
 * @returns {{ scene: Scene; terrains: TerrainBehaviour[]; grass: TerrainGrassBehaviour[]; trees: TerrainVegetationBehaviour[] }}
 */
function terrainScene(): { scene: Scene; terrains: TerrainBehaviour[]; grass: TerrainGrassBehaviour[]; trees: TerrainVegetationBehaviour[] } {
  const scene = new Scene();
  const terrains: TerrainBehaviour[] = [], grass: TerrainGrassBehaviour[] = [], trees: TerrainVegetationBehaviour[] = [];
  for (const name of ['A', 'B']) {
    const e = SceneEntity.instanciate(name);
    const t = new TerrainBehaviour(gl), g = new TerrainGrassBehaviour(gl), v = new TerrainVegetationBehaviour(gl);
    e.behaviours.push(t, g, v);
    scene.objects.push(e);
    terrains.push(t); grass.push(g); trees.push(v);
  }
  return { scene, terrains, grass, trees };
}

/**
 * @description Tests related to quality model functions, including preview presets, scene quality reading/writing,
 * and copying/migrating quality settings between previews and scenes.
 */
describe('quality-model', () => {
  /**
   * @description Verifies that preview presets correctly map to specific quality levels (Low/High)
   * and that modifications outside the defined preset structure result in null matches.
   */
  it('preview presets are shares of High, High itself only choices', () => {
    const low = PreviewQuality.preset(RenderQuality.Low);
    expect(low.renderScale).toBe(0.5);
    expect(low.shadowMapSize).toBe(ShadowMapSize.Small);
    expect(low.triplanar).toBeFalse();
    const high = PreviewQuality.preset(RenderQuality.High);
    expect(high.renderScale).toBeUndefined();
    expect(high.grassRadius).toBeUndefined();
    expect(PreviewQuality.matching(low)).toBe(RenderQuality.Low);
    expect(PreviewQuality.matching({ ...low, renderScale: 0.6 })).toBeNull();
    expect(PreviewQuality.matching({})).toBeNull();
  });

  /**
   * @description Tests the logic for reading quality settings from a scene across multiple terrains.
   * It checks how mixed values are reported and verifies that writing settings updates both terrain and scene properties correctly.
   */
  it('reads one value for all terrains, mixed when they differ, and writes every one', () => {
    const { scene, terrains, grass } = terrainScene();
    expect(SceneQualityEditor.read(scene).lodBias).toBe(1);
    terrains[1].lodBias = 2;
    expect(SceneQualityEditor.read(scene).lodBias).toBe('mixed');
    SceneQualityEditor.write(scene, 'lodBias', 0.5);
    SceneQualityEditor.write(scene, 'grassRadius', 30);
    SceneQualityEditor.write(scene, 'shadowDistance', 80);
    expect(terrains.map((t) => t.lodBias)).toEqual([0.5, 0.5]);
    expect(grass.map((g) => g.radius)).toEqual([30, 30]);
    expect(scene.renderPipeline.settings.shadowDistance.value).toBe(80);
    expect(SceneQualityEditor.read(new Scene()).lodBias).toBeUndefined();
  });

  /**
   * @description Tests the function that determines which predefined scene preset matches the current quality settings of a scene.
   * It verifies matching against a preset and checks for null matches when settings deviate.
   */
  it('tells which scene preset the values are', () => {
    const { scene } = terrainScene();
    expect(SceneQualityEditor.matching(SceneQualityEditor.read(scene))).toBe(RenderQuality.High);
    scene.applyQuality(RenderQuality.Low);
    expect(SceneQualityEditor.matching(SceneQualityEditor.read(scene))).toBe(RenderQuality.Low);
    SceneQualityEditor.write(scene, 'grassRadius', 99);
    expect(SceneQualityEditor.matching(SceneQualityEditor.read(scene))).toBeNull();
  });

  /**
   * @description Tests the process of copying quality settings from a preview object to a scene.
   * It confirms that settings are applied to the scene pipeline and individual terrain/grass/tree components,
   * and that density calculations correctly multiply based on preset values.
   */
  it('copying the preview multiplies the scene numbers and replaces its choices', () => {
    const { scene, terrains, grass, trees } = terrainScene();
    SceneQualityEditor.copyPreview(scene, { renderScale: 0.5, shadows: false, terrainLodBias: 0.5, grassDensity: 2, treeDensity: 4, terrainDetailDistance: 80 });
    const s = scene.renderPipeline.settings;
    expect(s.renderScale.value).toBe(0.5);
    expect(s.shadowsEnabled).toBeFalse();
    expect(s.terrainDetailDistance.value).toBe(80);
    expect(terrains[0].lodBias).toBe(0.5);
    expect(grass[1].density).toBe(QUALITY_PRESETS[RenderQuality.High].terrain.grassDensity * 2);
    expect(trees[0].density).toBe(1);
  });

  /**
   * @description Tests the migration utility for old viewport quality settings.
   * It ensures that known, supported old values are migrated correctly, while unknown or unsupported values are discarded.
   */
  it('migrates the old viewport quality, defaults left out', () => {
    expect(PreviewQuality.migrate({ renderScale: 1, dynamicResolution: false, terrainDetailDistance: 150 })).toEqual({});
    expect(PreviewQuality.migrate({ renderScale: 0.75, dynamicResolution: true, terrainDetailDistance: 60 }))
      .toEqual({ renderScale: 0.75, dynamicResolution: true, terrainDetailDistance: 60 });
  });
});

/**
 * @description Tests related to EditorSettings persistence and how preview settings interact with the editor state.
 */
describe('EditorSettings.preview', () => {
  /**
   * @description Verifies that preview settings persist across simulated reloads (serialization/deserialization)
   * and that older viewport settings can be correctly migrated into the new preview structure.
   */
  it('survives a reload, and settings from before load into it', () => {
    const s = new EditorSettings();
    s.preview = { renderScale: 0.5, shadows: false, grassRadius: undefined };
    const back = new EditorSettings();
    back.fromJson(JSON.parse(JSON.stringify(s.toJsonObject())));
    expect(back.preview).toEqual({ renderScale: 0.5, shadows: false });

    const old = JSON.parse(JSON.stringify(new EditorSettings().toJsonObject()));
    delete old.preview;
    old.viewportQuality = { renderScale: 0.6, dynamicResolution: false, terrainDetailDistance: 150 };
    const migrated = new EditorSettings();
    migrated.fromJson(old);
    expect(migrated.preview).toEqual({ renderScale: 0.6 });
  });

  /**
   * @description Confirms that applying preview quality settings affects the global engine host layer,
   * but does not modify the underlying scene object itself.
   */
  it('reaches the engine host layer, never the scene', () => {
    const scene = new Scene();
    const before = JSON.stringify(scene.toJsonObject());
    EditorService.prototype.applyPreviewQuality.call({}, { renderScale: 0.5, triplanar: false });
    expect(EngineQuality.host).toEqual({ renderScale: 0.5, triplanar: false });
    expect(JSON.stringify(scene.toJsonObject())).toBe(before);
    EngineQuality.resetHost();
  });
});

/**
 * @description Tests the functionality of the EngineQualityService, covering local persistence,
 * scene synchronization, and state resetting.
 */
describe('EngineQualityService', () => {
  let scene: Scene;
  let grass: TerrainGrassBehaviour[];
  let service: EngineQualityService;
  let settings: EditorSettingsService;

  beforeEach(() => {
    localStorage.removeItem('omg_settings');
    ({ scene, grass } = terrainScene());
    TestBed.configureTestingModule({
      providers: [{ provide: EditorService, useValue: { scene, gl: undefined, onSceneLoaded: new EventEmitter<Scene>() } }],
    });
    service = TestBed.inject(EngineQualityService);
    settings = TestBed.inject(EditorSettingsService);
  });

  afterEach(() => localStorage.removeItem('omg_settings'));

  /**
   * @description Tests that setting a preview value persists correctly in local storage and that
   * applying a preset correctly updates the stored preview state.
   */
  it('keeps the preview in this browser', () => {
    service.setPreview('grassRadius', 0.5);
    expect(JSON.parse(localStorage.getItem('omg_settings')!).preview).toEqual({ grassRadius: 0.5 });
    service.applyPreviewPreset(RenderQuality.Low);
    expect(PreviewQuality.matching(settings.settings.preview)).toBe(RenderQuality.Low);
  });

  /**
   * @description Tests the synchronization mechanism where copying preview settings to the scene
   * updates the scene components and clears the local preview state.
   */
  it('copying to the scene changes the scene and clears the preview', () => {
    service.setPreview('grassRadius', 0.5);
    service.copyPreviewToScene();
    expect(grass[0].radius).toBe(30);
    expect(settings.settings.preview).toEqual({});
  });

  /**
   * @description Tests the 'reset' functionality when a new scene object is added after the initial state.
   * It ensures that the reset restores the state of newly added objects to their default values.
   */
  it('Reset also brings back terrains made after the scene was opened', () => {
    service.setScene('renderScale', 0.5);
    const e = SceneEntity.instanciate('C');
    const t = new TerrainBehaviour(gl);
    e.behaviours.push(t);
    scene.objects.push(e);
    service.setScene('lodBias', 2);
    service.resetScene();
    expect(t.lodBias).toBe(1);
    expect(scene.renderPipeline.settings.renderScale.value).toBe(1);
  });

  /**
   * @description Tests that calling resetScene reverts scene properties to the values they held
   * before the quality window modified them, using a preset as the baseline.
   */
  it('Reset brings the scene back to its values before the window changed them', () => {
    service.setScene('grassRadius', 10);
    service.applyScenePreset(RenderQuality.Low);
    service.resetScene();
    expect(grass[0].radius).toBe(60);
    expect(scene.renderPipeline.settings.renderScale.value).toBe(1);
  });
});

/**
 * @description Tests the behavior of the Engine Quality window component, specifically ensuring it only opens once.
 */
describe('Engine Quality window', () => {
  /**
   * @description Verifies that the engine quality window opening function respects a singleton pattern
   * managed by the WindowService, preventing multiple instances from being active simultaneously.
   */
  it('opens once', () => {
    const windows = TestBed.inject(WindowService);
    let count = 0;
    windows.windows$.subscribe((w) => (count = w.length));
    EngineQualityWindow.open(windows);
    EngineQualityWindow.open(windows);
    expect(count).toBe(1);
  });
});