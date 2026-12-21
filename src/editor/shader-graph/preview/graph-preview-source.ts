/**
 * The preview's GLSL: the engine's graph-input.glsl with the compiled graph
 * in it, and a small lighting of its own (a sun and the sky) for lit graphs.
 * What the graph computes is exactly what a game computes; only the lights
 * are simpler.
 */
import { CompiledShaderGraph, fillGraphTemplate, graphInputSource } from 'omega-game-engine';

export const PREVIEW_VERTEX = `#version 300 es
layout(location = 0) in vec3 a_position;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec2 a_uv;
layout(location = 3) in vec3 a_tangent;
layout(location = 4) in vec3 a_bitangent;
uniform mat4 u_viewProj;
out vec2 v_uv;
out vec3 v_normal;
out vec3 v_position;
out vec3 v_tangent;
out vec3 v_bitangent;
void main() {
  v_uv = a_uv;
  v_normal = a_normal;
  v_position = a_position;
  v_tangent = a_tangent;
  v_bitangent = a_bitangent;
  gl_Position = u_viewProj * vec4(a_position, 1.0);
}`;

/**
 * The fragment shader of a compiled graph for the preview.
 * @param graph The compiled graph.
 * @returns GLSL ES 3.00.
 */
export function previewFragment(graph: CompiledShaderGraph): string {
  const lit = graph.mode === 'lit';
  return `#version 300 es
precision highp float;
in vec2 v_uv;
in vec3 v_normal;
in vec3 v_position;
in vec3 v_tangent;
in vec3 v_bitangent;
uniform vec3 u_cameraPosition;
out vec4 fragColor;

${fillGraphTemplate(graphInputSource(), graph)}

void main() {
  GraphInput i = graphInput(u_cameraPosition);
  GraphOutput o;
  o.baseColor = vec3(1.0);
  o.alpha = 1.0;
  o.normal = i.normal;
  o.emissive = vec3(0.0);
  o.roughness = 0.5;
  o.specular = 0.5;
  o.metallic = 0.0;
  o.reflection = 0.0;
  o.ao = 1.0;
  o.alphaClip = 0.0;
  graphSurface(i, o);
  if (o.alpha < o.alphaClip) discard;
  vec3 base = pow(max(o.baseColor, 0.0), vec3(2.2));
  vec3 glow = pow(max(o.emissive, 0.0), vec3(2.2));
  vec3 color = base + glow;
${lit ? `  vec3 n = normalize(o.normal);
  vec3 sun = normalize(vec3(0.5, 0.8, 0.35));
  float rough = clamp(o.roughness, 0.01, 1.0);
  float shine = 2.0 / (rough * rough) - 2.0;
  vec3 h = normalize(sun + i.viewDir);
  float spec = pow(max(dot(n, h), 0.0), shine) * o.specular * (1.0 - rough);
  vec3 sky = mix(vec3(0.18, 0.17, 0.16), vec3(0.35, 0.42, 0.55), n.y * 0.5 + 0.5);
  color = base * (1.0 - o.metallic * 0.5) * (max(dot(n, sun), 0.0) * vec3(1.0, 0.96, 0.88) + sky * o.ao) + spec + glow;` : ''}
  fragColor = vec4(pow(color / (1.0 + color), vec3(1.0 / 2.2)) * 1.25, clamp(o.alpha, 0.0, 1.0));
}`;
}
