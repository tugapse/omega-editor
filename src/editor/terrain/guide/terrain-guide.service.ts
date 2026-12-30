import { Injectable, signal } from '@angular/core';
import { Scene, TerrainBehaviour } from 'omega-game-engine';

const STORAGE_PREFIX = 'omg_terrain_guide:';

/**
 * The guide of a scene's terrains: a grid of metres in place of their textures, in
 * the Scene view alone. Each scene has its own, remembered in this browser.
 */
@Injectable({ providedIn: 'root' })
export class TerrainGuideService {
  private readonly shown = signal(false);
  private readonly present = signal(false);
  private sceneId = '';
  /** Whether the grid shows. */
  readonly on = this.shown.asReadonly();
  /** Whether the scene has a terrain to show it on. */
  readonly hasTerrain = this.present.asReadonly();

  /** Takes up what a scene was left with. */
  open(sceneId: string): void {
    this.sceneId = sceneId;
    this.shown.set(!!sceneId && localStorage.getItem(STORAGE_PREFIX + sceneId) === '1');
  }

  set(on: boolean): void {
    this.shown.set(on);
    if (!this.sceneId) return;
    if (on) localStorage.setItem(STORAGE_PREFIX + this.sceneId, '1');
    else localStorage.removeItem(STORAGE_PREFIX + this.sceneId);
  }

  /**
   * Tells the terrains, before a frame.
   * @param scene The scene.
   * @param sceneView Whether the frame is the Scene view's; a game never shows the guide.
   */
  apply(scene: Scene | null | undefined, sceneView: boolean): void {
    let any = false;
    for (const entity of scene?.objects ?? []) {
      const terrain = entity.getBehaviour(TerrainBehaviour);
      if (!terrain) continue;
      any = true;
      terrain.material.guide = sceneView && this.shown();
    }
    if (any !== this.present()) this.present.set(any);
  }
}
