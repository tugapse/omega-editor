import {
  DrawableBehaviour,
  RendererBehaviour,
  SpriteRendererBehaviour,
  SpriteShapeBehaviour,
  TilemapBehaviour,
} from "omega-game-engine";

/** One renderer (or text, or canvas) of the picking pass, with the index the pick reads back. */
export interface PickItem<T> {
  /** 1-based index into the objects the pass was drawn from. */
  id: number;
  entity: T;
  renderer: DrawableBehaviour;
  /**
   * Drawn as the game draws 2D: by sorting layer and order in layer, the later
   * over the earlier whatever their depth (it does not write depth).
   */
  flat: boolean;
  /** Its clear pixels let the click through (sprites, tiles and materials cut out by their alpha). */
  alphaTest: boolean;
}

/**
 * The order of the picking pass: 3D renderers first, in scene order, with the
 * depth test; then the 2D ones from the back to the front, as they are drawn,
 * so the one on top is picked and not the first in the scene (a big tilemap
 * would otherwise hide every sprite on it). Pure.
 */
export class PickOrder {
  static isFlat(renderer: DrawableBehaviour): boolean {
    return renderer instanceof SpriteRendererBehaviour || renderer instanceof TilemapBehaviour || renderer instanceof SpriteShapeBehaviour;
  }

  static of<T>(objects: readonly T[], rendererOf: (entity: T) => DrawableBehaviour | undefined): PickItem<T>[] {
    const solid: PickItem<T>[] = [], flat: PickItem<T>[] = [];
    objects.forEach((entity, index) => {
      const renderer = rendererOf(entity);
      if (!renderer) return;
      const isFlat = PickOrder.isFlat(renderer);
      const item = {
        id: index + 1, entity, renderer, flat: isFlat,
        alphaTest: renderer instanceof SpriteRendererBehaviour || renderer instanceof TilemapBehaviour || (renderer instanceof RendererBehaviour && renderer.alphaThreshold > 0),
      };
      (isFlat ? flat : solid).push(item);
    });
    // Array.sort is stable: equal orders keep the scene's order, as the pipeline does.
    flat.sort((a, b) => a.renderer.drawOrder - b.renderer.drawOrder);
    return [...solid, ...flat];
  }
}
