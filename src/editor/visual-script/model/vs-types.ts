/**
 * @fileoverview Core data types for Visual Scripting (`.vscript` documents):
 * port types, variable declarations, inline values, and type compatibility.
 */
import { GraphClip, GraphGroup, GraphLink, GraphNode, NodeGraph, PortRef } from '../../node-graph/model/graph-types';

export type { GraphClip, GraphGroup, GraphLink, GraphNode, PortRef };

/** Data types that can flow along data wires and be stored in script variables. */
export type VsDataType = 'boolean' | 'number' | 'string' | 'vec2' | 'vec3' | 'color' | 'entity' | 'behaviour' | 'list' | 'any';

/** Every port type, including execution flow (`exec`). */
export type VsPortType = 'exec' | VsDataType;

/** Value stored inline on a node port, setting, or variable default. */
export type VsValue = number[] | string | boolean;

/** Slider range constraint for an exposed numeric variable (`@range`). */
export interface VariableRange {
  min: number;
  max: number;
  step?: number;
}

/** A variable declared on a visual script. */
export interface ScriptVariable {
  id: string;
  name: string;
  type: Exclude<VsDataType, 'any' | 'behaviour' | 'list'>;
  /** True: public field shown in the Inspector and saved with the scene. False: private `_` field. */
  exposed: boolean;
  defaultValue: VsValue;
  header?: string;
  tooltip?: string;
  range?: VariableRange;
  space?: number;
  readOnly?: boolean;
  hidden?: boolean;
}

/** A visual script document. */
export interface VisualScriptGraph extends NodeGraph<VsValue> {
  /** Optional explicit class name; falls back to the file name in PascalCase. */
  className?: string;
  /** Menu category path in Add Behaviour (defaults to "Scripts"). */
  menuPath?: string;
  description?: string;
  variables: ScriptVariable[];
}

export type VsNode = GraphNode<VsValue>;
export type VsClip = GraphClip<VsValue>;

/** Visual colour for each port type and its links. */
export const VS_PORT_COLORS: Record<VsPortType, string> = {
  exec: '#f2f4f8',
  boolean: '#e05a6d',
  number: '#69c997',
  string: '#e88bd1',
  vec2: '#7bc96f',
  vec3: '#e8c547',
  color: '#d77ee8',
  entity: '#5ea8ff',
  behaviour: '#f0945d',
  list: '#6dd5ed',
  any: '#9aa5b1',
};

/** Header accent colour for each node category. */
export const VS_CATEGORY_COLORS: Record<string, string> = {
  event: '#b83c48',
  flow: '#73798a',
  variable: '#b07b3c',
  math: '#4f6fa3',
  logic: '#9e4f73',
  vector: '#7a5ca8',
  string: '#a84f8e',
  list: '#3b8ea5',
  transform: '#3f8e98',
  entity: '#4e8f6c',
  scene: '#3d7a5a',
  behaviour: '#c4743f',
  physics: '#3b6ea5',
  audio: '#9a59b5',
  particles: '#d97b38',
  animation: '#c45c82',
  ui: '#4a8db7',
  material: '#b5598a',
  input: '#b89a1f',
  debug: '#5f7f6a',
};

/** Whether a port type is execution flow. */
export function isExecType(type: VsPortType): boolean {
  return type === 'exec';
}

/** Whether an output of `from` may connect to an input of `to`. */
export function canConnectTypes(from: VsPortType, to: VsPortType): boolean {
  if (from === 'exec' || to === 'exec') return from === to;
  if (from === to || to === 'any' || from === 'any') return true;
  if (to === 'string') return true;
  return false;
}

/** Default inline value for a variable or unlinked input of a given data type. */
export function defaultValueFor(type: VsDataType): VsValue {
  switch (type) {
    case 'boolean': return false;
    case 'number': return [0];
    case 'string': return '';
    case 'vec2': return [0, 0];
    case 'vec3': return [0, 0, 0];
    case 'color': return [1, 1, 1, 1];
    case 'entity':
    case 'behaviour':
    case 'list':
    case 'any': return '';
  }
}

/** Valid JS/TS identifier (for class names and variable names). */
const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const RESERVED = new Set([
  'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do',
  'else', 'enum', 'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'import',
  'in', 'instanceof', 'new', 'null', 'return', 'super', 'switch', 'this', 'throw', 'true',
  'try', 'typeof', 'var', 'void', 'while', 'with', 'yield', 'let', 'static', 'implements',
  'interface', 'package', 'private', 'protected', 'public', 'await', 'async',
]);

export function isValidIdentifier(name: string): boolean {
  return IDENT_RE.test(name) && !RESERVED.has(name);
}

/** Formats a JS/TS literal expression from an inline value and port type. */
export function tsLiteral(type: VsPortType, value: VsValue | undefined): string {
  switch (type) {
    case 'boolean': return value === true ? 'true' : 'false';
    case 'number': {
      const n = Array.isArray(value) ? Number(value[0] ?? 0) : Number(value ?? 0);
      return Number.isFinite(n) ? String(n) : '0';
    }
    case 'string': return JSON.stringify(typeof value === 'string' ? value : '');
    case 'vec2': {
      const arr = Array.isArray(value) ? value : [0, 0];
      return `[${num(arr[0])}, ${num(arr[1])}]`;
    }
    case 'vec3': {
      const arr = Array.isArray(value) ? value : [0, 0, 0];
      return `[${num(arr[0])}, ${num(arr[1])}, ${num(arr[2])}]`;
    }
    case 'color': {
      const arr = Array.isArray(value) ? value : [1, 1, 1, 1];
      return `[${num(arr[0], 1)}, ${num(arr[1], 1)}, ${num(arr[2], 1)}, ${num(arr[3], 1)}]`;
    }
    case 'list':
      return '[]';
    case 'entity':
    case 'behaviour':
    case 'any':
    case 'exec':
      return 'undefined';
  }
}

function num(v: unknown, fallback = 0): string {
  const n = Number(v);
  return Number.isFinite(n) ? String(n) : String(fallback);
}

/** Casts a TypeScript expression of `from` to `to` when needed. */
export function castTsExpr(expr: string, from: VsPortType, to: VsPortType): string {
  if (from === to || to === 'any' || from === 'any' || to === 'exec' || from === 'exec') return expr;
  if (to === 'string') return `String(${expr})`;
  return expr;
}

/** Formats an unlinked input's inline value as a short hint on the node card. */
export function formatVsValue(type: VsPortType, value: VsValue | undefined): string {
  if (type === 'exec' || type === 'entity' || type === 'behaviour' || type === 'list' || type === 'any') return '';
  if (type === 'boolean') return value === true ? 'true' : 'false';
  if (type === 'string') {
    const s = typeof value === 'string' ? value : '';
    return s ? `"${s}"` : '""';
  }
  if (Array.isArray(value)) {
    return value.map((n) => (Number.isInteger(n) ? String(n) : Number(n.toFixed(2)).toString())).join(', ');
  }
  return '';
}
