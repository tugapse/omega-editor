/**
 * @fileoverview Visual Script node definitions: ports (exec + data), settings,
 * dynamic specialization (variables), and TypeScript code emission hooks.
 */
import { VisualScriptGraph, VsNode, VsPortType, VsValue } from '../model/vs-types';

export type VsNodeCategory =
  | 'event'
  | 'flow'
  | 'variable'
  | 'math'
  | 'logic'
  | 'vector'
  | 'string'
  | 'list'
  | 'transform'
  | 'entity'
  | 'scene'
  | 'behaviour'
  | 'physics'
  | 'audio'
  | 'particles'
  | 'animation'
  | 'ui'
  | 'material'
  | 'input'
  | 'debug';

/** One input or output port on a visual script node. */
export interface VsPortDef {
  id: string;
  labelKey: string;
  /** Literal label override (used for dynamic variable names). */
  label?: string;
  type: VsPortType;
  /** Default inline value when unlinked (editable in properties). */
  default?: VsValue;
}

export interface VsSettingOption {
  value: string;
  labelKey: string;
}

export interface VsSettingDef {
  id: string;
  labelKey: string;
  kind: 'text' | 'number' | 'boolean' | 'select' | 'variable';
  default: VsValue;
  options?: readonly VsSettingOption[];
}

export interface VsNodeProblem {
  nodeId: string | null;
  code: string;
  args?: Record<string, string | number>;
}

/** Context passed to a node during TypeScript compilation. */
export interface VsEmitContext {
  readonly node: VsNode;
  readonly graph: VisualScriptGraph;
  /** Resolves an input port to a TypeScript expression (linked or inline default). */
  input(port: string): string;
  /** Whether an input port is linked. */
  linked(port: string): boolean;
  /** Reads a setting value or its default. */
  setting(id: string): VsValue;
  /** Requests a named import from `"omega-game-engine"`. */
  useImport(symbol: string): void;
  /** Requests a private helper field on the generated class (e.g. `_once_n1 = false;`). */
  addField(declaration: string): void;
  /** Registers a statement run at the start of `update(elapsed)` (used by timers/cooldowns/delays). */
  addUpdateLine(statement: string): void;
  /** Allocates a unique local variable name (e.g. `v0`). */
  freshVar(prefix?: string): string;
  /** Emits a single indented TypeScript statement line. */
  line(statement: string): void;
  /** Emits the downstream execution chain connected to an outgoing `exec` port. */
  emitExec(port: string): void;
  /** Binds a local expression to one of this node's data output ports (for exec nodes with data outputs, e.g. loop index). */
  setOutput(port: string, expr: string): void;
  /** Reports a compilation problem on this node. */
  problem(code: string, args?: Record<string, string | number>): void;
}

/** Definition of a visual script node kind. */
export interface VsNodeDef {
  type: string;
  category: VsNodeCategory;
  labelKey: string;
  /** Optional dynamic title override (e.g. `Get speed`). */
  label?: string;
  inputs: readonly VsPortDef[];
  outputs: readonly VsPortDef[];
  settings?: readonly VsSettingDef[];
  /** At most one instance allowed in a graph (e.g. OnStart, OnUpdate, OnStop). */
  single?: boolean;
  /** Event entry point: emits a lifecycle method on the generated class. */
  event?: {
    method: 'onStart' | 'update' | 'onStop' | 'collisionEnter' | 'collisionExit' | 'triggerEnter' | 'triggerExit' | 'custom';
    /** Fixed data output expressions provided by the event (e.g. `{ elapsed: 'elapsed' }`). */
    outputs?: Record<string, string>;
  };
  /** Specializes ports/title for a specific node instance (e.g. variable nodes). */
  specialize?(node: VsNode, graph: VisualScriptGraph): VsNodeDef;
  /** For pure (data-only) nodes: returns a TS expression for each output port. */
  eval?(ctx: VsEmitContext): Record<string, string>;
  /** For impure (exec) nodes: emits TS statements and calls `ctx.emitExec(...)`. */
  exec?(ctx: VsEmitContext): void;
}
