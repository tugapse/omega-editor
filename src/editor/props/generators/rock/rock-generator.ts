/**
 * The rock generator: stones and rocks of any size, from gravel to a cliff.
 * Each variant is a rock of its own (rock-surface.ts), with its place in the
 * texture; a prop can also be several of them lying together.
 */
import { SeededRandom } from 'omega-game-engine';
import { ExtraFn, RawMesh } from '../../bake/mesh-bake';
import { PropCategory, RockRecipe } from '../../prop-types';
import { TexturePart } from '../../textures/texture-parts';
import { TexturePixels } from '../../textures/texture-noise';
import { RockTexture, RockTextureRequest } from '../../textures/rock/rock-texture';
import { GeometryRequest, PropGenerator, TextureRequest } from '../generator';
import { RockBox } from './rock-box';
import { RockFace, RockSkin } from './rock-skin';

/** Seeds of variants are this far apart. */
const VARIANT_STEP = 13;
/** Rocks at least this big (m) are seen from close by as larger than the screen: they get more texels. */
const BIG = 3;

export class RockGenerator implements PropGenerator<'rock'> {
  readonly id = 'rock' as const;
  readonly categories: readonly PropCategory[] = ['stone', 'rock'];
  private readonly skins = new Map<string, RockFace[]>();
  private skinsOf = '';

  doubleSided(): boolean {
    return false;
  }

  metres({ height }: RockRecipe): number {
    return height;
  }

  geometry(recipe: RockRecipe, { seed, variant, variants, lod }: GeometryRequest): RawMesh {
    const out: RawMesh = { positions: [], normals: [], uvs: [], indices: [] }, count = Math.max(Math.round(recipe.count), 1);
    if (count === 1) {
      RockGenerator.add(out, recipe, this.skin(recipe, seed + variant * VARIANT_STEP), variants, variant, lod);
      return out;
    }
    const random = SeededRandom.create(seed * 977 + variant * 131), largest = Math.max(recipe.width, recipe.depth);
    for (let i = 0; i < count; i++) {
      // Evenly round and outwards, the bigger ones near the middle.
      const rock = (variant + i) % variants, turn = i * 2.39996 + random() * 0.9, far = Math.sqrt((i + 0.35 + random() * 0.5) / count), size = (1 - far * 0.35) * (0.45 + 0.55 * random()) + 0.12;
      const reach = Math.max(recipe.spread / 2 - (largest / 2) * size, 0) * far, place = { x: Math.cos(turn) * reach, z: Math.sin(turn) * reach, size, turn: random() * Math.PI * 2 };
      // Far away the small ones are not missed.
      if (lod > 1 && i % 2) continue;
      RockGenerator.add(out, recipe, this.skin(recipe, seed + rock * VARIANT_STEP), variants, rock, lod, place);
    }
    return out;
  }

  extra({ height }: RockRecipe): ExtraFn {
    // Darker where it meets the ground and on what faces down; the hollows are in the texture.
    return (p, n) => {
      const up = Math.min(Math.max(p[1] / (height * 0.3), 0), 1);
      return { tint: 0.5, windLevel: 0, windPhase: 0, ao: (0.62 + 0.38 * up * (2 - up)) * (0.8 + 0.2 * Math.min(n[1] + 1, 1)) };
    };
  }

  texture(recipe: RockRecipe, seed: number, _sources: unknown, request: TextureRequest): TexturePixels {
    return RockGenerator.draw(recipe, seed, request).albedo;
  }

  relief(recipe: RockRecipe, seed: number, request: TextureRequest): TexturePixels {
    return RockGenerator.draw(recipe, seed, request).relief;
  }

  textureSize({ width, height, depth, count }: RockRecipe, variants: number): number {
    const largest = Math.max(width, height, depth);
    if (count > 1 || largest < 0.5) return 256;
    if (largest < 1) return 512;
    return largest >= BIG && variants <= 2 ? 2048 / Math.max(...RockBox.grid(variants)) : 1024;
  }

  parts(): TexturePart[] {
    return [{ id: 'stone', rect: [0, 0, 1, 1], upright: false, repeat: 'both', defaultRepeat: 4, holes: false }];
  }

  rooting(_recipe: RockRecipe, height: number): { trunk: number; sink: number } {
    return { trunk: 0, sink: height * 0.08 };
  }

  prepare(recipe: RockRecipe, seed: number, request: TextureRequest): Promise<void> {
    return RockTexture.prepare(RockGenerator.request(recipe, seed, request));
  }

  private static draw(recipe: RockRecipe, seed: number, request: TextureRequest) {
    return RockTexture.draw(RockGenerator.request(recipe, seed, request));
  }

  private static request(recipe: RockRecipe, seed: number, { variants, size, only }: TextureRequest): RockTextureRequest {
    return { recipe, seeds: Array.from({ length: variants }, (_, k) => seed + k * VARIANT_STEP), size, ...(recipe.count === 1 && only !== undefined && { only }) };
  }

  /** The finest mesh of a rock: every level of detail is made from it. */
  private skin(recipe: RockRecipe, seed: number): RockFace[] {
    const key = JSON.stringify(recipe);
    if (key !== this.skinsOf) {
      this.skins.clear();
      this.skinsOf = key;
    }
    let skin = this.skins.get(`${seed}`);
    if (!skin) this.skins.set(`${seed}`, (skin = RockSkin.of(recipe, seed)));
    return skin;
  }

  /** Adds a rock at a level of detail: each level has half the corners of the last, among the same ones. */
  private static add(out: RawMesh, recipe: RockRecipe, skin: RockFace[], rocks: number, rock: number, lod: number, place = { x: 0, z: 0, size: 1, turn: 0 }): void {
    const step = Math.min(2 ** lod, 4, ...skin.flatMap((f) => [f.across, f.up])), cos = Math.cos(place.turn), sin = Math.sin(place.turn);
    skin.forEach(({ across, up, positions: p, normals: n }, face) => {
      const [l, t, r, b] = RockBox.rect(rocks, rock, face, recipe), first = out.positions.length / 3, wide = across / step + 1;
      for (let j = 0; j <= up; j += step) {
        for (let i = 0; i <= across; i += step) {
          const o = (j * (across + 1) + i) * 3;
          out.positions.push((p[o] * cos + p[o + 2] * sin) * place.size + place.x, p[o + 1] * place.size, (p[o + 2] * cos - p[o] * sin) * place.size + place.z);
          out.normals.push(n[o] * cos + n[o + 2] * sin, n[o + 1], n[o + 2] * cos - n[o] * sin);
          out.uvs.push(l + (r - l) * (i / across), t + (b - t) * (j / up));
        }
      }
      for (let j = 0; j < up / step; j++) {
        for (let i = 0; i < across / step; i++) {
          const a = first + j * wide + i, d = a + wide;
          // Across the shorter way, so that ridges are not cut.
          const gap = (x: number, y: number) => Math.hypot(...[0, 1, 2].map((k) => out.positions[x * 3 + k] - out.positions[y * 3 + k]));
          if (gap(a, d + 1) <= gap(a + 1, d)) out.indices.push(a, a + 1, d + 1, a, d + 1, d);
          else out.indices.push(a, a + 1, d, a + 1, d + 1, d);
        }
      }
    });
  }
}
