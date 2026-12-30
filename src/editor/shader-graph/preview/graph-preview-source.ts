/**
 * The preview's GLSL: the engine's graph-input.glsl with the compiled graph
 * in it, and a small lighting of its own (a sun and the sky) for lit graphs.
 * What the graph computes is exactly what a game computes; only the lights
 * are simpler.
 */
import { CompiledShaderGraph, fillGraphTemplate, graphInputDefines, graphInputSource, graphVertexSource } from 'omega-game-engine';

/**
 * The preview's vertex shader; with the graph's vertex stage when it moves
 * the vertices (the object sits at the origin: its space is the world's).
 * @param graph The compiled graph, if any.
 */
export function previewVertex(graph?: CompiledShaderGraph | null): string {
  const moves = !!graph?.vertex;
  return `#version 300 es
${graph ? graphInputDefines(graph) : ''}layout(location = 0) in vec3 a_position;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec2 a_uv;
layout(location = 3) in vec3 a_tangent;
layout(location = 4) in vec3 a_bitangent;
uniform mat4 u_viewProj;
uniform mat4 u_viewMatrix;
const mat4 u_worldMatrix = mat4(1.0);
${moves ? 'uniform float u_time;\nvoid graphVertex(inout vec3 position, inout vec3 normal, inout vec3 tangent, inout vec3 bitangent, vec2 uv, vec3 objectPosition, vec3 objectNormal);' : ''}
// The shapes have no colours nor a second uv: white, and the first.
#ifdef GRAPH_COLOR
out vec4 v_vertexColor;
#endif
#ifdef GRAPH_UV2
out vec2 v_uv2;
#endif
#ifdef GRAPH_OBJECT
out vec3 v_objectPosition;
out vec3 v_objectNormal;
#endif
#ifdef GRAPH_IDS
flat out vec2 v_graphIds;
#endif
out vec2 v_uv;
out vec3 v_normal;
out vec3 v_position;
out vec3 v_tangent;
out vec3 v_bitangent;
void main() {
  vec3 position = a_position, normal = a_normal, tangent = a_tangent, bitangent = a_bitangent;
#ifdef GRAPH_COLOR
  v_vertexColor = vec4(1.0);
#endif
#ifdef GRAPH_UV2
  v_uv2 = a_uv;
#endif
#ifdef GRAPH_OBJECT
  v_objectPosition = a_position;
  v_objectNormal = a_normal;
#endif
#ifdef GRAPH_IDS
  v_graphIds = vec2(float(gl_VertexID), float(gl_InstanceID));
#endif
${moves ? '  graphVertex(position, normal, tangent, bitangent, a_uv, a_position, a_normal);' : ''}
  v_uv = a_uv;
  v_normal = normal;
  v_position = position;
  v_tangent = tangent;
  v_bitangent = bitangent;
  gl_Position = u_viewProj * vec4(position, 1.0);
}
${moves ? graphVertexSource(graph!) : ''}`;
}

/** The preview's vertex shader for a graph that does not move its vertices. */
export const PREVIEW_VERTEX = previewVertex(null);

/**
 * The preview's scene, as the engine's graph-scene.glsl gives it to a game: the
 * object at the origin, a fixed sun and a sky. Same functions, same meaning.
 */
const PREVIEW_SCENE = `uniform mat4 u_viewProj;
uniform mat4 u_viewMatrix;
uniform float u_aspect;
#define PREVIEW_SUN normalize(vec3(0.5, 0.8, 0.35))
#define PREVIEW_SUN_COLOR vec3(1.0, 0.96, 0.88)
vec3 previewSky(vec3 n) { return mix(vec3(0.18, 0.17, 0.16), vec3(0.35, 0.42, 0.55), n.y * 0.5 + 0.5); }
mat4 graphObjectMatrix() { return mat4(1.0); }
mat4 graphViewMatrix() { return u_viewMatrix; }
vec3 graphObjectPosition() { return vec3(0.0); }
vec3 graphObjectScale() { return vec3(1.0); }
vec2 graphScreenUv(vec3 position) {
  vec4 clip = u_viewProj * vec4(position, 1.0);
  return clip.xy / max(abs(clip.w), 0.00001) * 0.5 + 0.5;
}
float graphScreenAspect() { return u_aspect; }
vec3 graphCameraForward() { return -normalize(u_cameraPosition); }
vec3 graphMainLightDirection() { return PREVIEW_SUN; }
vec3 graphMainLightColor() { return pow(PREVIEW_SUN_COLOR, vec3(1.0 / 2.2)); }
vec3 graphAmbientLight(vec3 n) { return pow(previewSky(normalize(n)), vec3(1.0 / 2.2)); }
// No scene behind the preview: a checkerboard far away, so distortion shows.
uniform vec2 u_previewSize;
vec2 graphSceneUv() { return gl_FragCoord.xy / u_previewSize; }
vec3 graphSceneColor(vec2 screenUv) {
  vec2 cell = floor(screenUv * vec2(u_aspect, 1.0) * 10.0);
  return mod(cell.x + cell.y, 2.0) < 1.0 ? vec3(0.24) : vec3(0.42);
}
float graphSceneDistance(vec2 screenUv) { return 50.0; }
float graphPixelDistance(vec3 position) { return -dot(position - u_cameraPosition, normalize(u_cameraPosition)); }
// Lighting nodes: the sun (no shadows) and a warm point light low on the left.
#define PREVIEW_LAMP vec3(-1.6, -0.6, 1.4)
vec3 previewLamp(vec3 n) {
  vec3 to = PREVIEW_LAMP - v_position;
  return vec3(1.0, 0.55, 0.25) * max(dot(normalize(n), normalize(to)), 0.0) * 2.0 / (1.0 + dot(to, to));
}
vec3 graphLocalLight(vec3 n) { return pow(previewLamp(n), vec3(1.0 / 2.2)); }
vec3 graphDirectLight(vec3 n) {
  return pow(max(dot(normalize(n), PREVIEW_SUN), 0.0) * PREVIEW_SUN_COLOR + previewLamp(n), vec3(1.0 / 2.2));
}
float graphMainShadow(vec3 n) { return 0.0; }
vec3 graphHighlight(vec3 n, vec3 toEye, float sharpness) {
  float shine = pow(max(dot(normalize(n), normalize(PREVIEW_SUN + toEye)), 0.0), max(sharpness, 1.0));
  return pow(shine * PREVIEW_SUN_COLOR, vec3(1.0 / 2.2));
}
// Reflections: the preview's sky, and no scene on the screen to mirror.
vec3 graphEnvironment(vec3 position, vec3 direction, float blur) { return pow(previewSky(normalize(direction)), vec3(1.0 / 2.2)); }
vec4 graphSceneReflection(vec3 from, vec3 direction) { return vec4(0.0); }
// No fog in the preview.
vec3 graphFog(vec3 color, vec3 position) { return color; }
`;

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

${PREVIEW_SCENE}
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
  o.litColor = vec3(0.0);
  graphSurface(i, o);
  if (o.alpha < o.alphaClip) discard;
  vec3 base = pow(max(o.baseColor, 0.0), vec3(2.2));
  vec3 glow = pow(max(o.emissive, 0.0), vec3(2.2));
  vec3 color = base + glow;
${lit ? `  vec3 n = normalize(o.normal);
  vec3 sun = PREVIEW_SUN;
  float rough = clamp(o.roughness, 0.01, 1.0);
  float shine = 2.0 / (rough * rough) - 2.0;
  vec3 h = normalize(sun + i.viewDir);
  float spec = pow(max(dot(n, h), 0.0), shine) * o.specular * (1.0 - rough);
  vec3 sky = previewSky(n);
  color = base * (1.0 - o.metallic * 0.5) * (max(dot(n, sun), 0.0) * PREVIEW_SUN_COLOR + sky * o.ao) + spec + glow;
#ifdef GRAPH_LIT_COLOR
  color = pow(max(o.litColor, 0.0), vec3(2.2)) + glow;
#endif` : ''}
  // Alpha-clipped surfaces (cutouts/dissolve) keep surviving pixels opaque, as the engine's opaque pass does.
  float outAlpha = o.alphaClip > 0.0 ? 1.0 : clamp(o.alpha, 0.0, 1.0);
  fragColor = vec4(pow(color / (1.0 + color), vec3(1.0 / 2.2)) * 1.25, outAlpha);
}`;
}
