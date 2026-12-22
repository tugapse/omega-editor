import { BuiltinTextures, SceneEntity, SpriteRendererBehaviour, TilemapBehaviour } from 'omega-game-engine';

/** The pixels per unit of the built-in shapes: 64 × 64 pictures one unit wide. */
const SHAPE_PIXELS_PER_UNIT = 64;

/** Makes the 2D entities of the "+" menu: sprites and tilemaps. */
export class SpriteEntities {
  /** A sprite of a built-in white shape, one unit wide. */
  static shape(gl: WebGL2RenderingContext, name: string, uri: string = BuiltinTextures.spriteSquare): SceneEntity {
    return SpriteEntities.image(gl, name, uri, SHAPE_PIXELS_PER_UNIT);
  }

  /** A sprite of an image of the project. */
  static image(gl: WebGL2RenderingContext, name: string, uri: string, pixelsPerUnit: number): SceneEntity {
    const entity = SceneEntity.instanciate(name);
    const sprite = new SpriteRendererBehaviour(gl);
    sprite.textureUri = uri;
    sprite.pixelsPerUnit = pixelsPerUnit;
    entity.addBehaviour(sprite);
    return entity;
  }

  /** An empty 16 × 16 tilemap of one-unit tiles; its tile set is picked in the inspector. */
  static tilemap(gl: WebGL2RenderingContext, name: string): SceneEntity {
    const entity = SceneEntity.instanciate(name);
    entity.addBehaviour(new TilemapBehaviour(gl));
    return entity;
  }
}
