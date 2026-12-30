/** The preview's shaders. */

/** The engine's wind on baked props (default.vert), in the prop's own units. */
const WIND = `
uniform vec4 uWind; // direction (x, z), how far it moves the top (0: still), speed
uniform float uTime;
uniform float uMetres; // of one unit
vec3 blown(vec3 p, float bend, float phase) {
  float along = dot(p.xz * uMetres, uWind.xy) * 0.08;
  float sway = sin(uTime * uWind.w - along + phase) * 0.7 + sin(uTime * uWind.w * 2.3 + phase * 3.1) * 0.3;
  p.xz += uWind.xy * (sway * 0.6 + 0.4) * uWind.z / uMetres * bend;
  return p;
}`;

const ATTRIBUTES = `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aExtra;
uniform mat4 uViewProj;
uniform vec4 uPlace; // where it stands, and its size
uniform vec2 uTurn; // cosine and sine of its turn about y
vec3 turned(vec3 v) { return vec3(v.x * uTurn.x - v.z * uTurn.y, v.y, v.x * uTurn.y + v.z * uTurn.x); }
${WIND}
vec3 placed(vec3 p, vec4 extra) {
  // The wind comes from where it comes, whatever the turn.
  return blown(turned(p) * uPlace.w + uPlace.xyz, extra.y, extra.z + uTurn.x * 3.0);
}`;

export const PROP_VS = `${ATTRIBUTES}
out vec3 vNormal;
out vec2 vUv;
out vec4 vExtra;
out vec3 vPos;
void main() {
  vNormal = turned(aNormal);
  vUv = aUv;
  vExtra = aExtra;
  vPos = placed(aPos, aExtra);
  gl_Position = uViewProj * vec4(vPos, 1.0);
}`;

/** Haze and the light of a clear day, for the sky and what is far. */
const DAY = `
const vec3 SUN = vec3(0.4967, 0.7947, 0.3477);
const vec3 HAZE = vec3(0.62, 0.72, 0.80);
vec3 finished(vec3 c) { return pow(c * 0.75, vec3(1.0 / 2.2)); }`;

export const PROP_FS = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vNormal;
in vec2 vUv;
in vec4 vExtra;
in vec3 vPos;
uniform sampler2D uAlbedo;
uniform sampler2D uNormalMap;
uniform sampler2D uGrid; // the ground
uniform float uGridMetres; // how much of it the picture shows
uniform vec4 uFoot; // the ground's colour, and whether what grows starts in it
uniform sampler2DShadow uShadow;
uniform mat4 uSunViewProj;
uniform float uShadowTexel; // of the shadow map, in units
uniform int uHasShadow;
uniform int uHasNormal;
uniform int uMode; // 0 lit, 1 ground, 2 baked AO alone, 3 plain colour
uniform vec3 uPlain;
uniform float uFar; // where the ground is lost in the haze
uniform float uMetres;
uniform float uCutoff; // texels with less alpha are not drawn (leaf cards); 0: opaque
out vec4 outColor;
${DAY}
// The engine's propNormal (light.frag): the frame comes from screen derivatives, green is towards smaller v.
vec3 mapped(vec3 n) {
  vec3 m = texture(uNormalMap, vUv).rgb * 2.0 - 1.0;
  vec3 dp1 = dFdx(vPos), dp2 = dFdy(vPos);
  vec2 duv1 = dFdx(vUv), duv2 = dFdy(vUv);
  vec3 p2 = cross(dp2, n), p1 = cross(n, dp1);
  vec3 t = p2 * duv1.x + p1 * duv2.x;
  vec3 b = p2 * duv1.y + p1 * duv2.y;
  float l = max(dot(t, t), dot(b, b));
  if (l <= 0.0) return n;
  float k = inversesqrt(l) * (dot(dp1, p2) < 0.0 ? -1.0 : 1.0);
  return normalize(t * (k * m.x) - b * (k * m.y) + n * m.z);
}
// How much of the sun gets here, over 3 x 3 texels.
float sunlit(vec3 n) {
  if (uHasShadow == 0) return 1.0;
  vec4 at = uSunViewProj * vec4(vPos + (n + SUN) * uShadowTexel * 1.5, 1.0);
  vec3 c = at.xyz * 0.5 + 0.5;
  if (any(lessThan(c, vec3(0.0))) || any(greaterThan(c, vec3(1.0)))) return 1.0;
  vec2 texel = 1.0 / vec2(textureSize(uShadow, 0));
  float lit = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) lit += texture(uShadow, vec3(c.xy + vec2(x, y) * texel, c.z));
  return lit / 9.0;
}
void main() {
  bool ground = uMode == 1;
  vec3 n = ground ? vec3(0.0, 1.0, 0.0) : normalize(vNormal);
  vec4 texel = vec4(1.0);
  if (uMode == 0 || uMode == 2) {
    texel = texture(uAlbedo, vUv);
    if (texel.a < uCutoff) discard;
    if (uHasNormal == 1) n = mapped(n);
  }
  if (uMode == 2) {
    outColor = vec4(vec3(vExtra.w), 1.0);
    return;
  }
  // As in a scene: light adds up in linear colour, and goes on round leaves (leafLight in light.frag).
  vec3 albedo = ground ? pow(texture(uGrid, vPos.xz * uMetres / uGridMetres).rgb, vec3(2.2)) : uMode == 3 ? uPlain : pow(texel.rgb, vec3(2.2)) * vExtra.x * 2.0;
  if (uMode == 0 && uFoot.a > 0.0) albedo = mix(uFoot.rgb, albedo, smoothstep(0.0, 0.65, sqrt(max(vExtra.y, 0.0))));
  float wrap = uMode == 0 && uCutoff > 0.0 ? 0.5 : 0.0;
  float diffuse = max((dot(n, SUN) + wrap) / (1.0 + wrap), 0.0) * sunlit(n);
  vec3 sky = mix(vec3(0.24, 0.23, 0.22), vec3(0.34, 0.42, 0.55), n.y * 0.5 + 0.5);
  vec3 color = albedo * (diffuse * vec3(1.0, 0.96, 0.88) + sky) * (ground ? 1.0 : vExtra.w);
  if (ground) color = mix(color, HAZE, smoothstep(uFar * 0.12, uFar, length(vPos.xz)));
  outColor = vec4(finished(color), 1.0);
}`;

/** The prop as the sun sees it. */
export const SHADOW_VS = `${ATTRIBUTES}
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = uViewProj * vec4(placed(aPos, aExtra), 1.0);
}`;

export const SHADOW_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uAlbedo;
uniform float uCutoff;
void main() {
  if (uCutoff > 0.0 && texture(uAlbedo, vUv).a < uCutoff) discard;
}`;

/** The sky, over the whole canvas. */
export const SKY_VS = `#version 300 es
uniform mat4 uInverse;
out vec3 vRay;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vec4 near = uInverse * vec4(p, -1.0, 1.0), far = uInverse * vec4(p, 1.0, 1.0);
  vRay = far.xyz / far.w - near.xyz / near.w;
  gl_Position = vec4(p, 1.0, 1.0);
}`;

export const SKY_FS = `#version 300 es
precision highp float;
in vec3 vRay;
out vec4 outColor;
${DAY}
void main() {
  vec3 ray = normalize(vRay);
  vec3 c = mix(HAZE, vec3(0.13, 0.29, 0.60), pow(max(ray.y, 0.0), 0.6));
  c += vec3(1.0, 0.9, 0.7) * pow(max(dot(ray, SUN), 0.0), 60.0) * 0.35;
  outColor = vec4(finished(c), 1.0);
}`;
