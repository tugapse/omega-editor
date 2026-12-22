import { BuiltinTextures, Color, PointLight, SceneEntity, SpotLight, SpriteRendererBehaviour, SpriteShapeBehaviour, TilemapBehaviour } from 'omega-game-engine';

/** The pixels per unit of the built-in shapes: 64 × 64 pictures one unit wide. */
const SHAPE_PIXELS_PER_UNIT = 64;

/** How far a 2D light reaches, in world units. */
const LIGHT_2D_RANGE = 6;

/** Makes the 2D entities of the "+" menu: sprites, tilemaps, sprite shapes and 2D lights. */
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

  /** A 4 × 2 sprite shape, filled with its colour until it is given images. */
  static spriteShape(gl: WebGL2RenderingContext, name: string): SceneEntity {
    const entity = SceneEntity.instanciate(name);
    entity.addBehaviour(new SpriteShapeBehaviour(gl));
    return entity;
  }

  /** A warm light that lights the lit sprites around it, fading out at its range. */
  static pointLight2D(name: string): PointLight {
    return SpriteEntities.light2D(new PointLight(name));
  }

  /** A cone of light pointing down the screen, for lamps and torches. */
  static spotLight2D(name: string): SpotLight {
    const light = SpriteEntities.light2D(new SpotLight(name));
    light.coneAngles.inner = 20;
    light.coneAngles.outer = 35;
    SpriteEntities.pointDown(light);
    return light;
  }

  /** A spot light in the picture's plane, pointing down (its forward is -Y). */
  static pointDown(light: SpotLight): void {
    light.transform.setLocalRotation(90, 0, 0);
    light.transform.updateMatrices();
  }

  /** Full strength at the light, and none past its range: the falloff of the 2D lights is the range alone. */
  private static light2D<T extends PointLight | SpotLight>(light: T): T {
    light.color = new Color(1, 0.85, 0.6, 1);
    light.range = LIGHT_2D_RANGE;
    light.attenuation.constant = 1;
    light.attenuation.linear = 0;
    light.attenuation.quadratic = 0;
    light.castShadows = false;
    return light;
  }
}
