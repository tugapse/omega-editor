/**
 * @fileoverview Tries a user node before it is saved: a small graph that shows
 * one of its outputs (unlit, as the colour; lit, as the lit colour, when it
 * reads the lights), compiled like any graph, then
 * compiled by WebGL so the GLSL errors land on the lines of the node's body.
 */
import { CompiledShaderGraph } from 'omega-game-engine';
import { GraphLink, GraphNode, ShaderGraph } from '../model/graph-types';
import { CompileProblem, compileShaderGraph } from '../compiler/graph-compiler';
import { NodeRegistry } from '../nodes/node-registry';
import { OUTPUT_NODE } from '../nodes/output-node';
import { PREVIEW_VERTEX, previewFragment } from '../preview/graph-preview-source';
import { USER_BODY_MARK, UserNode, readsLights, userFunctionName, userNodeDef, userNodeType } from './user-node';

/** A GLSL error, on a line of the node's body (0 when it is somewhere else). */
export interface GlslError {
  line: number;
  text: string;
}

/** What trying a node gave. */
export interface UserNodeTrial {
  /** The test graph compiled, for the preview; null when it did not compile. */
  compiled: CompiledShaderGraph | null;
  /** The graph's problems (a texture not linked…). */
  problems: CompileProblem[];
  /** WebGL's errors. */
  errors: GlslError[];
}

const NODE_ID = 'node';
const OUTPUT_ID = 'output';

/**
 * The graph that shows a user node: its output `shown` as the colour, and a
 * texture property (white) on each texture input.
 */
export function trialGraph(assetId: string, node: UserNode, shown: string): ShaderGraph {
  const lit = readsLights(node.glsl);
  const nodes: GraphNode[] = [
    { id: OUTPUT_ID, type: OUTPUT_NODE.type, x: 400, y: 0, values: { mode: lit ? 'lit' : 'unlit' } },
    { id: NODE_ID, type: userNodeType(assetId), x: 100, y: 0, values: {} },
  ];
  const links: GraphLink[] = [];
  if (node.outputs.some((p) => p.id === shown)) {
    links.push({ id: 'shown', from: { node: NODE_ID, port: shown }, to: { node: OUTPUT_ID, port: lit ? 'lit_color' : 'base_color' } });
  }
  node.inputs.filter((p) => p.type === 'texture').forEach((port, k) => {
    const id = `texture${k}`;
    nodes.push({ id, type: 'property.texture', x: -200, y: k * 80, values: { name: port.name || port.id, value: 'builtin://white' } });
    links.push({ id: `link_${id}`, from: { node: id, port: 'out' }, to: { node: NODE_ID, port: port.id } });
  });
  return { nodes, links };
}

/**
 * Tries a node as it is now, saved or not.
 * @param gl A WebGL 2 context to compile in, or null to skip that step.
 * @param assetId The id of its file.
 * @param node The node.
 * @param shown The output to show.
 */
export function tryUserNode(gl: WebGL2RenderingContext | null, assetId: string, node: UserNode, shown: string): UserNodeTrial {
  const def = userNodeDef(assetId, node);
  const result = compileShaderGraph(trialGraph(assetId, node, shown), (type) => (type === def.type ? def : NodeRegistry.get(type)));
  if (!result.compiled || !gl) return { compiled: result.compiled, problems: result.problems, errors: [] };
  const fragment = previewFragment(result.compiled);
  const errors = glslErrors(gl, fragment, userFunctionName(assetId), node.glsl);
  return { compiled: errors.length ? null : result.compiled, problems: result.problems, errors };
}

/**
 * WebGL's errors for a fragment shader, on the lines of a user node's body.
 * @param fn The node's function name, after the body's mark.
 * @param body The body, to keep line numbers inside it.
 */
export function glslErrors(gl: WebGL2RenderingContext, fragment: string, fn: string, body: string): GlslError[] {
  const vs = gl.createShader(gl.VERTEX_SHADER)!, fs = gl.createShader(gl.FRAGMENT_SHADER)!;
  gl.shaderSource(vs, PREVIEW_VERTEX);
  gl.compileShader(vs);
  gl.shaderSource(fs, fragment);
  gl.compileShader(fs);
  const log = gl.getShaderParameter(fs, gl.COMPILE_STATUS) ? '' : gl.getShaderInfoLog(fs) ?? '';
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return parseGlslLog(log, bodyStart(fragment, fn), body.split('\n').length);
}

/** The line number (1-based) of the mark before a node's body, or -1. */
export function bodyStart(fragment: string, fn: string): number {
  return fragment.split('\n').findIndex((line) => line.trim() === `${USER_BODY_MARK} ${fn}`) + 1 || -1;
}

/**
 * The errors of a WebGL info log ("ERROR: 0:12: 'x' : undeclared identifier").
 * @param mark The line of the mark before the body (its first line is the next).
 * @param bodyLines How many lines the body has.
 */
export function parseGlslLog(log: string, mark: number, bodyLines: number): GlslError[] {
  const errors: GlslError[] = [];
  for (const raw of log.split('\n')) {
    if (/compilation (terminated|errors?)/i.test(raw)) continue;
    const match = /^ERROR:\s*\d+:(\d+):\s*(.*)$/.exec(raw.trim());
    if (!match) {
      if (raw.trim()) errors.push({ line: 0, text: raw.trim() });
      continue;
    }
    const line = Number(match[1]) - mark;
    errors.push({ line: mark > 0 && line >= 1 && line <= bodyLines ? line : 0, text: match[2]!.trim() });
  }
  return errors;
}
