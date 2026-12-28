/**
 * @fileoverview Shader graphs on the scene's objects: giving one to a mesh,
 * and drawing the scene's materials again after their graph was saved.
 */
import { signal } from '@angular/core';
import {
  CompiledShaderGraph, GraphMaterial, GraphShader, GraphUnlitShader, MeshRendererBehaviour, Resources, Scene, SceneEntity, Shader,
} from 'omega-game-engine';
import { HistoryEntry } from '@editor/scene/history/scene-history.service';

const refreshed = signal(0);
/** Grows each time a graph was saved and the scene's materials took it: what shows a material's graph reads it again. */
export const shaderGraphsRefreshed = refreshed.asReadonly();

/** The graph shader for a mode. */
function shaderFor(gl: WebGL2RenderingContext, material: GraphMaterial, compiled: CompiledShaderGraph): Shader {
  return compiled.mode === 'unlit' ? new GraphUnlitShader(gl, material) : new GraphShader(gl, material);
}

/** Puts a shader on a renderer and waits until it can draw. */
async function use(renderer: MeshRendererBehaviour, shader: Shader): Promise<void> {
  renderer.useShader(shader);
  await shader.initialize();
}

/**
 * Gives an entity's mesh a material drawn by a graph. Its colour is kept.
 * @param label What the history shows.
 * @returns The undo step, or null when the entity has no mesh.
 */
export async function applyShaderGraph(
  gl: WebGL2RenderingContext, entity: SceneEntity, uri: string, compiled: CompiledShaderGraph, label: string,
): Promise<HistoryEntry | null> {
  const renderer = entity.getBehaviour(MeshRendererBehaviour);
  if (!renderer?.mesh?.meshData) return null;
  const before = renderer.shader!;
  const material = new GraphMaterial();
  material.graphUri = uri;
  material.graph = compiled;
  if (before?.material?.color) material.color = before.material.color.clone?.() ?? before.material.color;
  const after = shaderFor(gl, material, compiled);
  await use(renderer, after);
  return {
    label,
    undo: () => use(renderer, before),
    redo: () => use(renderer, after),
  };
}

/**
 * Draws again every material of the scene that uses a compiled graph, after
 * it was saved: they take the new graph, and the shader of its mode.
 * @returns How many renderers changed.
 */
export async function refreshShaderGraph(gl: WebGL2RenderingContext, scene: Scene | undefined, uri: string, compiled: CompiledShaderGraph): Promise<number> {
  // Graphs loaded from now on read the new file.
  Resources.for(gl).shaders.remove(uri);
  let count = 0;
  for (const entity of scene?.objects ?? []) {
    for (const renderer of entity.behaviours.filter((b): b is MeshRendererBehaviour => b instanceof MeshRendererBehaviour)) {
      const shader = renderer.shader;
      const material = shader?.material;
      if (!(material instanceof GraphMaterial) || material.graphUri !== uri) continue;
      material.graph = compiled;
      const wanted = compiled.mode === 'unlit' ? GraphUnlitShader : GraphShader;
      if (shader instanceof wanted) await shader.rebuild();
      else await use(renderer, shaderFor(gl, material, compiled));
      count++;
    }
  }
  refreshed.update((n) => n + 1);
  return count;
}
