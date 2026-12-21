import { ColorMaterial, ResourceHandle, Resources, Texture } from 'omega-game-engine';
import { MISSING_TEXTURE_URI, TextureChoice } from '@editor/assets/texture-refs';

/** The textures of a material's slots. */
export class MaterialTextures {
  /** What the inspector took for each slot, to let it go when the slot gets another. */
  private static readonly held = new WeakMap<object, Map<string, ResourceHandle<Texture>>>();

  static of(material: ColorMaterial, key: string): Texture | null {
    const value = (material as unknown as Record<string, unknown>)[key];
    return value instanceof Texture ? value : null;
  }

  /** Loads a texture and puts it in a slot; null empties it. */
  static async set(gl: WebGL2RenderingContext, material: ColorMaterial, key: string, choice: TextureChoice | null): Promise<void> {
    const handle = await Resources.for(gl).textures.acquire(choice?.uri ?? MISSING_TEXTURE_URI);
    let slots = MaterialTextures.held.get(material);
    if (!slots) MaterialTextures.held.set(material, (slots = new Map()));
    slots.get(key)?.release(); // the texture this slot showed before
    slots.set(key, handle);
    (material as unknown as Record<string, unknown>)[key] = handle.value;
  }
}
