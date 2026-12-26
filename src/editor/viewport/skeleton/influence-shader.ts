/** Draws a skinned mesh again, coloured by how much each part follows a bone. */
export const INFLUENCE_VS = `#version 300 es
in vec3 a_position;
in uvec4 a_joints;
in vec4 a_weights;
uniform mat4 u_viewProjection;
uniform mat4 u_world;
uniform highp sampler2D u_jointTexture;
uniform int u_own;
uniform uint u_carried[8];
out float v_own;
out float v_carried;

mat4 jointMatrix(uint joint) {
  int row = int(joint);
  return mat4(texelFetch(u_jointTexture, ivec2(0, row), 0), texelFetch(u_jointTexture, ivec2(1, row), 0),
              texelFetch(u_jointTexture, ivec2(2, row), 0), texelFetch(u_jointTexture, ivec2(3, row), 0));
}

void main() {
  mat4 skin = mat4(0.0);
  v_own = 0.0;
  v_carried = 0.0;
  for (int i = 0; i < 4; i++) {
    uint joint = a_joints[i];
    skin += a_weights[i] * jointMatrix(joint);
    if (int(joint) == u_own) v_own += a_weights[i];
    else if (joint < 256u && (u_carried[joint >> 5] & (1u << (joint & 31u))) != 0u) v_carried += a_weights[i];
  }
  gl_Position = u_viewProjection * (u_world * (skin * vec4(a_position, 1.0)));
}`;

export const INFLUENCE_FS = `#version 300 es
precision highp float;
in float v_own;
in float v_carried;
out vec4 color;

// Blue for a little, then green and yellow, red for all of it.
vec3 heat(float w) {
  return clamp(vec3(4.0 * w - 2.0, w < 0.5 ? 4.0 * w : 4.0 - 4.0 * w, 2.0 - 4.0 * w), 0.0, 1.0);
}

void main() {
  if (v_own < 0.01 && v_carried < 0.01) discard;
  float own = smoothstep(0.0, 0.08, v_own);
  vec3 carried = vec3(0.62, 0.45, 1.0);
  color = mix(vec4(carried, 0.35 * min(v_carried, 1.0)), vec4(heat(min(v_own, 1.0)), 0.78), own);
}`;
