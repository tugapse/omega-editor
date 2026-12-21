import { ShaderSources } from 'omega-game-engine';

/** Shaders that are the editor's, or that need more than an object to draw. */
const IGNORED = ['handle', 'entity', 'entity_picker', 'retro'];

/** The engine's shader files an object can be drawn with. */
export class ShaderFiles {
  static list(stage: 'frag' | 'vertex'): { key: string; value: string }[] {
    return Object.entries(ShaderSources[stage] as Record<string, string>)
      .filter(([key, file]) => /\.(frag|vert)$/.test(file) && !/\/(tools|functions)\//.test(file) && !IGNORED.includes(key))
      .map(([key, value]) => ({ key, value }));
  }
}
