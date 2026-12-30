import { Scene, TerrainBehaviour, TerrainGrassBehaviour, TerrainVegetationBehaviour } from 'omega-game-engine';
import { SceneQualityKey } from './quality-model';
import { SceneQualityEditor } from './scene-quality-editor';

/** A scene's quality settings at one moment, to put them back later. */
export class SceneQualitySnapshot {
  private readonly pipeline: Record<string, unknown>;
  private readonly terrains: [TerrainBehaviour, number, boolean, boolean][];
  private readonly grass: [TerrainGrassBehaviour, number, number][];
  private readonly trees: [TerrainVegetationBehaviour, number, boolean][];

  /** @param scene The scene to remember. */
  constructor(private readonly scene: Scene) {
    const { terrains, grass, trees } = SceneQualityEditor.terrainParts(scene);
    const { settings } = scene.renderPipeline;
    this.pipeline = { ...settings.pipelineQuality(), targetFrameRate: settings.targetFrameRate.value, antiAliasing: settings.antiAliasing };
    this.terrains = terrains.map((t) => [t, t.lodBias, t.material.triplanar, t.material.parallax]);
    this.grass = grass.map((g) => [g, g.radius, g.density]);
    this.trees = trees.map((t) => [t, t.density, t.castShadows]);
  }

  /** Adds the terrains, grass and trees that came into the scene since. */
  extend(): void {
    const now = new SceneQualitySnapshot(this.scene);
    const add = <T extends [object, ...unknown[]]>(into: T[], from: T[]) => {
      const known = new Set(into.map((e) => e[0]));
      for (const e of from) if (!known.has(e[0])) into.push(e);
    };
    add(this.terrains, now.terrains);
    add(this.grass, now.grass);
    add(this.trees, now.trees);
  }

  /** Puts the scene back as it was. */
  restore(): void {
    for (const [k, v] of Object.entries(this.pipeline)) SceneQualityEditor.write(this.scene, k as SceneQualityKey, v as number | boolean);
    for (const [t, lod, triplanar, parallax] of this.terrains) { t.lodBias = lod; Object.assign(t.material, { triplanar, parallax }); t.applyLod(); }
    for (const [g, radius, density] of this.grass) { g.radius = radius; g.density = density; }
    for (const [t, density, shadows] of this.trees) { t.density = density; t.castShadows = shadows; }
  }
}
