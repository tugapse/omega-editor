/**
 * @fileoverview Nodes that read the scene: the camera, the object, the screen and
 * the lights. Their GLSL calls the functions of the engine's graph-scene.glsl
 * (and of the preview's own version, preview/graph-preview-source.ts).
 */
import { NodeDef, PortDef } from './node-definition';

const NORMAL_IN: PortDef = { id: 'normal', labelKey: 'port.normal', type: 'vec3', implicit: 'i.normal' };

/** A hash of the object's origin, 0 to 1: the same for an object as long as it stays put. */
const OBJECT_RANDOM = 'fract(sin(dot(graphObjectPosition(), vec3(12.9898, 78.233, 37.719))) * 43758.5453)';

const CAMERA: NodeDef = {
  type: 'scene.camera',
  category: 'scene',
  labelKey: 'node.scene_camera',
  inputs: [],
  outputs: [
    { id: 'position', labelKey: 'port.position', type: 'vec3' },
    { id: 'distance', labelKey: 'port.distance', type: 'float' },
    { id: 'forward', labelKey: 'port.forward', type: 'vec3' },
  ],
  emit: () => ({ position: 'u_cameraPosition', distance: 'length(u_cameraPosition - i.position)', forward: 'graphCameraForward()' }),
};

const OBJECT: NodeDef = {
  type: 'scene.object',
  category: 'scene',
  labelKey: 'node.scene_object',
  inputs: [],
  outputs: [
    { id: 'position', labelKey: 'port.position', type: 'vec3' },
    { id: 'scale', labelKey: 'port.scale', type: 'vec3' },
    { id: 'random', labelKey: 'port.random', type: 'float' },
  ],
  emit: () => ({ position: 'graphObjectPosition()', scale: 'graphObjectScale()', random: OBJECT_RANDOM }),
};

const SCREEN: NodeDef = {
  type: 'scene.screen',
  category: 'scene',
  labelKey: 'node.scene_screen',
  inputs: [],
  outputs: [
    { id: 'uv', labelKey: 'port.uv', type: 'vec2' },
    { id: 'aspect', labelKey: 'port.aspect', type: 'float' },
  ],
  emit: () => ({ uv: 'graphScreenUv(i.position)', aspect: 'graphScreenAspect()' }),
};

const MAIN_LIGHT: NodeDef = {
  type: 'scene.main_light',
  category: 'scene',
  labelKey: 'node.scene_main_light',
  inputs: [NORMAL_IN],
  outputs: [
    { id: 'direction', labelKey: 'port.direction', type: 'vec3' },
    { id: 'color', labelKey: 'port.color', type: 'vec3' },
    { id: 'facing', labelKey: 'port.facing', type: 'float' },
  ],
  emit: (ctx) => ({
    direction: 'graphMainLightDirection()',
    color: 'graphMainLightColor()',
    facing: `max(dot(normalize(${ctx.input('normal')}), graphMainLightDirection()), 0.0)`,
  }),
};

const AMBIENT_LIGHT: NodeDef = {
  type: 'scene.ambient_light',
  category: 'scene',
  labelKey: 'node.scene_ambient_light',
  inputs: [NORMAL_IN],
  outputs: [{ id: 'color', labelKey: 'port.color', type: 'vec3' }],
  emit: (ctx) => ({ color: `graphAmbientLight(${ctx.input('normal')})` }),
};

const SCENE_UV: PortDef = { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'graphSceneUv()' };

/** How far behind the pixel what is drawn there is (metres), never below 0. */
const thicknessAt = (uv: string) => `max(graphSceneDistance(${uv}) - graphPixelDistance(i.position), 0.0)`;

const SCENE_COLOR: NodeDef = {
  type: 'scene.scene_color',
  category: 'scene',
  labelKey: 'node.scene_scene_color',
  readsScene: true,
  inputs: [SCENE_UV],
  outputs: [{ id: 'color', labelKey: 'port.color', type: 'vec3' }],
  emit: (ctx) => ({ color: `graphSceneColor(${ctx.input('uv')})` }),
};

const SCENE_DEPTH: NodeDef = {
  type: 'scene.scene_depth',
  category: 'scene',
  labelKey: 'node.scene_scene_depth',
  readsScene: true,
  inputs: [SCENE_UV],
  outputs: [
    { id: 'distance', labelKey: 'port.distance', type: 'float' },
    { id: 'thickness', labelKey: 'port.thickness', type: 'float' },
  ],
  emit: (ctx) => ({ distance: `graphSceneDistance(${ctx.input('uv')})`, thickness: thicknessAt(ctx.input('uv')) }),
};

const DEPTH_FADE: NodeDef = {
  type: 'scene.depth_fade',
  category: 'scene',
  labelKey: 'node.scene_depth_fade',
  readsScene: true,
  inputs: [{ id: 'distance', labelKey: 'port.distance', type: 'float', default: [1] }],
  outputs: [{ id: 'fade', labelKey: 'port.fade', type: 'float' }],
  emit: (ctx) => ({ fade: `clamp(${thicknessAt('graphSceneUv()')} / max(${ctx.input('distance')}, 0.0001), 0.0, 1.0)` }),
};

/** Which side of the mesh the pixel shows: 1 its front, 0 its back (when the renderer draws both). */
const FRONT_FACE: NodeDef = {
  type: 'scene.front_face',
  category: 'scene',
  labelKey: 'node.scene_front_face',
  inputs: [],
  outputs: [{ id: 'front', labelKey: 'port.front', type: 'float' }],
  emit: () => ({ front: '(gl_FrontFacing ? 1.0 : 0.0)' }),
};

/** The view mirrored from the pixel: what is drawn on the screen and a ray meets. */
const REFLECTED_DIR: PortDef = { id: 'direction', labelKey: 'port.direction', type: 'vec3', implicit: 'reflect(-i.viewDir, i.normal)' };

const SCENE_REFLECTION: NodeDef = {
  type: 'scene.scene_reflection',
  category: 'scene',
  labelKey: 'node.scene_scene_reflection',
  readsScene: true,
  inputs: [REFLECTED_DIR],
  outputs: [
    { id: 'color', labelKey: 'port.color', type: 'vec3' },
    { id: 'found', labelKey: 'port.found', type: 'float' },
  ],
  emit: (ctx) => {
    const r = ctx.temp('vec4', `graphSceneReflection(i.position, normalize(${ctx.input('direction')}))`);
    return { color: `${r}.rgb`, found: `${r}.a` };
  },
};

const ENVIRONMENT: NodeDef = {
  type: 'scene.environment',
  category: 'scene',
  labelKey: 'node.scene_environment',
  litOnly: true,
  inputs: [REFLECTED_DIR, { id: 'blur', labelKey: 'port.blur', type: 'float', default: [0] }],
  outputs: [{ id: 'color', labelKey: 'port.color', type: 'vec3' }],
  emit: (ctx) => ({ color: `graphEnvironment(i.position, normalize(${ctx.input('direction')}), ${ctx.input('blur')})` }),
};

const FOG: NodeDef = {
  type: 'scene.fog',
  category: 'scene',
  labelKey: 'node.scene_fog',
  litOnly: true,
  inputs: [{ id: 'color', labelKey: 'port.color', type: 'vec3', default: [1, 1, 1] }],
  outputs: [{ id: 'color', labelKey: 'port.color', type: 'vec3' }],
  emit: (ctx) => ({ color: `graphFog(${ctx.input('color')}, i.position)` }),
};

export const SCENE_NODES: readonly NodeDef[] = [
  CAMERA, OBJECT, SCREEN, MAIN_LIGHT, AMBIENT_LIGHT, SCENE_COLOR, SCENE_DEPTH, DEPTH_FADE, FRONT_FACE, SCENE_REFLECTION, ENVIRONMENT, FOG,
];
