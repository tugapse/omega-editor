import { PortType } from '../model/graph-types';

/** The colour of a port's dot and its links, by type. */
export const PORT_COLORS: Record<PortType, string> = {
  float: '#9aa5b1',
  vec2: '#7bc96f',
  vec3: '#e8c547',
  vec4: '#d77ee8',
  texture: '#e86f5c',
  cubemap: '#e0884f',
};
