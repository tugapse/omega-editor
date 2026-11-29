import { EventEmitter } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  EngineQuality, QUALITY_PRESETS, RenderQuality, Scene, SceneEntity, ShadowMapSize, TerrainBehaviour,
  TerrainGrassBehaviour, TerrainVegetationBehaviour,
} from 'omega-game-engine';
import { EditorSettings } from '@editor/interfaces/editor-settings';
import { EditorService } from '@editor/services/editor.service';
import { EditorSettingsService } from '@editor/services/editor.settings';
import { EngineQualityService } from '@editor/services/engine-quality.service';
import { WindowService } from '@editor/services/window.service';
import { openEngineQualityWindow } from '@editor/components/engine-quality-window/engine-quality-window';
import {
  copyPreviewToScene, matchingPreview, matchingScene, migrateViewportQuality, previewPreset, readSceneQuality, writeSceneQuality,
} from './quality-model';

const gl = {} as WebGL2RenderingContext;

/** A scene with two terrains, each with grass and trees. */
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

describe('quality-model', () => {
  it('preview presets are shares of High, High itself only choices', () => {
    const low = previewPreset(RenderQuality.Low);
    expect(low.renderScale).toBe(0.5);
    expect(low.shadowMapSize).toBe(ShadowMapSize.Small);
    expect(low.triplanar).toBeFalse();
    const high = previewPreset(RenderQuality.High);
    expect(high.renderScale).toBeUndefined();
    expect(high.grassRadius).toBeUndefined();
    expect(matchingPreview(low)).toBe(RenderQuality.Low);
    expect(matchingPreview({ ...low, renderScale: 0.6 })).toBeNull();
    expect(matchingPreview({})).toBeNull();
  });

  it('reads one value for all terrains, mixed when they differ, and writes every one', () => {
    const { scene, terrains, grass } = terrainScene();
    expect(readSceneQuality(scene).lodBias).toBe(1);
    terrains[1].lodBias = 2;
    expect(readSceneQuality(scene).lodBias).toBe('mixed');
    writeSceneQuality(scene, 'lodBias', 0.5);
    writeSceneQuality(scene, 'grassRadius', 30);
    writeSceneQuality(scene, 'shadowDistance', 80);
    expect(terrains.map((t) => t.lodBias)).toEqual([0.5, 0.5]);
    expect(grass.map((g) => g.radius)).toEqual([30, 30]);
    expect(scene.renderPipeline.settings.shadowDistance.value).toBe(80);
    expect(readSceneQuality(new Scene()).lodBias).toBeUndefined();
  });

  it('tells which scene preset the values are', () => {
    const { scene } = terrainScene();
    expect(matchingScene(readSceneQuality(scene))).toBe(RenderQuality.High);
    scene.applyQuality(RenderQuality.Low);
    expect(matchingScene(readSceneQuality(scene))).toBe(RenderQuality.Low);
    writeSceneQuality(scene, 'grassRadius', 99);
    expect(matchingScene(readSceneQuality(scene))).toBeNull();
  });

  it('copying the preview multiplies the scene numbers and replaces its choices', () => {
    const { scene, terrains, grass, trees } = terrainScene();
    copyPreviewToScene(scene, { renderScale: 0.5, shadows: false, terrainLodBias: 0.5, grassDensity: 2, treeDensity: 4, terrainDetailDistance: 80 });
    const s = scene.renderPipeline.settings;
    expect(s.renderScale.value).toBe(0.5);
    expect(s.shadowsEnabled).toBeFalse();
    expect(s.terrainDetailDistance.value).toBe(80);
    expect(terrains[0].lodBias).toBe(0.5);
    expect(grass[1].density).toBe(QUALITY_PRESETS[RenderQuality.High].terrain.grassDensity * 2);
    expect(trees[0].density).toBe(1);
  });

  it('migrates the old viewport quality, defaults left out', () => {
    expect(migrateViewportQuality({ renderScale: 1, dynamicResolution: false, terrainDetailDistance: 150 })).toEqual({});
    expect(migrateViewportQuality({ renderScale: 0.75, dynamicResolution: true, terrainDetailDistance: 60 }))
      .toEqual({ renderScale: 0.75, dynamicResolution: true, terrainDetailDistance: 60 });
  });
});

describe('EditorSettings.preview', () => {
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

  it('reaches the engine host layer, never the scene', () => {
    const scene = new Scene();
    const before = JSON.stringify(scene.toJsonObject());
    EditorService.prototype.applyPreviewQuality.call({}, { renderScale: 0.5, triplanar: false });
    expect(EngineQuality.host).toEqual({ renderScale: 0.5, triplanar: false });
    expect(JSON.stringify(scene.toJsonObject())).toBe(before);
    EngineQuality.resetHost();
  });
});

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

  it('keeps the preview in this browser', () => {
    service.setPreview('grassRadius', 0.5);
    expect(JSON.parse(localStorage.getItem('omg_settings')!).preview).toEqual({ grassRadius: 0.5 });
    service.applyPreviewPreset(RenderQuality.Low);
    expect(matchingPreview(settings.settings.preview)).toBe(RenderQuality.Low);
  });

  it('copying to the scene changes the scene and clears the preview', () => {
    service.setPreview('grassRadius', 0.5);
    service.copyPreviewToScene();
    expect(grass[0].radius).toBe(30);
    expect(settings.settings.preview).toEqual({});
  });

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

  it('Reset brings the scene back to its values before the window changed them', () => {
    service.setScene('grassRadius', 10);
    service.applyScenePreset(RenderQuality.Low);
    service.resetScene();
    expect(grass[0].radius).toBe(60);
    expect(scene.renderPipeline.settings.renderScale.value).toBe(1);
  });
});

describe('Engine Quality window', () => {
  it('opens once', () => {
    const windows = new WindowService();
    let count = 0;
    windows.windows$.subscribe((w) => (count = w.length));
    openEngineQualityWindow(windows);
    openEngineQualityWindow(windows);
    expect(count).toBe(1);
  });
});
