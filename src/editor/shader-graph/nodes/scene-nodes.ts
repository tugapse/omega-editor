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

export const SCENE_NODES: readonly NodeDef[] = [CAMERA, OBJECT, SCREEN, MAIN_LIGHT, AMBIENT_LIGHT];
