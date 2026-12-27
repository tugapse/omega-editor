/**
 * @fileoverview Compiles a VisualScriptGraph into a clean TypeScript
 * `ScriptBehaviour` class ready for `ScriptBuildService` and `esbuild-wasm`.
 */
import {
  GraphLink, ScriptVariable, VisualScriptGraph, VsNode, VsPortType, VsValue,
  castTsExpr, isExecType, isValidIdentifier, tsLiteral,
} from '../model/vs-types';
import { variableFieldName } from '../nodes/variable-nodes';
import { VsEmitContext, VsNodeDef, VsNodeProblem } from '../nodes/vs-node-definition';
import { VsNodeRegistry } from '../nodes/vs-node-registry';

export interface VsCompileResult {
  /** Compiled TypeScript source, or null when fatal problems prevent code generation. */
  code: string | null;
  /** Resolved class name used in the emitted file. */
  className: string;
  problems: VsNodeProblem[];
  /** Resolved port types by "nodeId:portId", for canvas wire colouring. */
  portTypes: Map<string, VsPortType>;
}

/**
 * Compiles a visual script graph to TypeScript.
 * @param graph The visual script document.
 * @param fallbackClassName Class name derived from the file name when `graph.className` is blank.
 */
export function compileVisualScript(graph: VisualScriptGraph, fallbackClassName = 'VisualScript'): VsCompileResult {
  const problems: VsNodeProblem[] = [];
  const portTypes = new Map<string, VsPortType>();
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const defs = new Map<string, VsNodeDef>();

  for (const node of graph.nodes) {
    const def = VsNodeRegistry.forNode(node, graph);
    if (!def) {
      problems.push({ nodeId: node.id, code: 'unknown_node', args: { type: node.type } });
      continue;
    }
    defs.set(node.id, def);
    for (const p of def.inputs) portTypes.set(`${node.id}:${p.id}`, p.type);
    for (const p of def.outputs) portTypes.set(`${node.id}:${p.id}`, p.type);
  }

  const className = (graph.className?.trim() || fallbackClassName).trim();
  if (!isValidIdentifier(className)) {
    problems.push({ nodeId: null, code: 'invalid_class_name', args: { name: className } });
  }

  // Validate variable names.
  const seenVarNames = new Set<string>();
  for (const v of graph.variables) {
    if (!isValidIdentifier(v.name)) {
      problems.push({ nodeId: null, code: 'invalid_variable_name', args: { name: v.name } });
    } else if (seenVarNames.has(v.name)) {
      problems.push({ nodeId: null, code: 'duplicate_variable_name', args: { name: v.name } });
    } else {
      seenVarNames.add(v.name);
    }
  }

  // Index links: data links by input ("node:port"), exec links by output ("node:port").
  const dataLinkTo = new Map<string, GraphLink>();
  const execLinkFrom = new Map<string, GraphLink>();
  for (const link of graph.links) {
    const fromType = portTypes.get(`${link.from.node}:${link.from.port}`);
    if (!fromType) continue;
    if (isExecType(fromType)) execLinkFrom.set(`${link.from.node}:${link.from.port}`, link);
    else dataLinkTo.set(`${link.to.node}:${link.to.port}`, link);
  }

  const imports = new Set<string>(['ClassMetadata', 'ClassType', 'ScriptBehaviour']);
  const extraFields: string[] = [];
  const updatePrelude: string[] = [];
  let varCounter = 0;
  const freshVar = (prefix = 'v') => `${prefix}${varCounter++}`;

  /** Emits the body of one lifecycle event method. */
  const emitEventBody = (eventNode: VsNode, eventDef: VsNodeDef): string[] => {
    const lines: string[] = [];
    let indent = 2;
    const boundOutputs = new Map<string, string>();
    if (eventDef.event?.outputs) {
      for (const [port, expr] of Object.entries(eventDef.event.outputs)) {
        boundOutputs.set(`${eventNode.id}:${port}`, expr);
      }
    }

    const pushLine = (raw: string): void => {
      const trimmed = raw.trimEnd();
      if (trimmed.startsWith('}')) indent = Math.max(2, indent - 1);
      lines.push(`${'  '.repeat(indent)}${trimmed}`);
      if (trimmed.endsWith('{')) indent++;
    };

    const visitingData = new Set<string>();
    const evalPureNode = (nodeId: string, outPort: string): string => {
      const bound = boundOutputs.get(`${nodeId}:${outPort}`);
      if (bound !== undefined) return bound;
      const node = byId.get(nodeId);
      const def = defs.get(nodeId);
      if (!node || !def || !def.eval) return 'undefined';
      if (visitingData.has(nodeId)) {
        problems.push({ nodeId, code: 'data_cycle' });
        return 'undefined';
      }
      visitingData.add(nodeId);
      const ctx = makeContext(node, def);
      const result = def.eval(ctx);
      visitingData.delete(nodeId);
      return result[outPort] ?? 'undefined';
    };

    const resolveInput = (node: VsNode, def: VsNodeDef, portId: string): string => {
      const port = def.inputs.find((p) => p.id === portId);
      if (!port) return 'undefined';
      const link = dataLinkTo.get(`${node.id}:${portId}`);
      if (link) {
        const fromType = portTypes.get(`${link.from.node}:${link.from.port}`) ?? 'any';
        const expr = evalPureNode(link.from.node, link.from.port);
        return castTsExpr(expr, fromType, port.type);
      }
      const own = node.values[portId];
      return tsLiteral(port.type, own !== undefined ? own : port.default);
    };

    const visitingExec = new Set<string>();
    const emitExecFrom = (nodeId: string, outPort: string): void => {
      const link = execLinkFrom.get(`${nodeId}:${outPort}`);
      if (!link) return;
      const nextNode = byId.get(link.to.node);
      const nextDef = defs.get(link.to.node);
      if (!nextNode || !nextDef || !nextDef.exec) return;
      if (visitingExec.has(nextNode.id)) {
        problems.push({ nodeId: nextNode.id, code: 'exec_cycle' });
        return;
      }
      visitingExec.add(nextNode.id);
      nextDef.exec(makeContext(nextNode, nextDef));
      visitingExec.delete(nextNode.id);
    };

    const makeContext = (node: VsNode, def: VsNodeDef): VsEmitContext => ({
      node,
      graph,
      input: (port) => resolveInput(node, def, port),
      linked: (port) => dataLinkTo.has(`${node.id}:${port}`),
      setting: (id): VsValue => {
        const s = def.settings?.find((x) => x.id === id);
        return node.values[id] ?? s?.default ?? '';
      },
      useImport: (symbol) => imports.add(symbol),
      addField: (decl) => {
        if (!extraFields.includes(decl)) extraFields.push(decl);
      },
      addUpdateLine: (stmt) => {
        if (!updatePrelude.includes(stmt)) updatePrelude.push(stmt);
      },
      freshVar,
      line: pushLine,
      emitExec: (port) => emitExecFrom(node.id, port),
      setOutput: (port, expr) => boundOutputs.set(`${node.id}:${port}`, expr),
      problem: (code, args) => problems.push({ nodeId: node.id, code, args }),
    });

    emitExecFrom(eventNode.id, 'exec');
    return lines;
  };

  // Collect physics contact event bodies (wired into onStart via ColliderBehaviour.onContact).
  const contactSpecs: readonly { method: 'collisionEnter' | 'collisionExit' | 'triggerEnter' | 'triggerExit'; cond: string }[] = [
    { method: 'collisionEnter', cond: '!_isTrigger && _event.started' },
    { method: 'collisionExit', cond: '!_isTrigger && !_event.started' },
    { method: 'triggerEnter', cond: '_isTrigger && _event.started' },
    { method: 'triggerExit', cond: '_isTrigger && !_event.started' },
  ];
  const contactBlocks: string[] = [];
  for (const spec of contactSpecs) {
    const node = graph.nodes.find((n) => defs.get(n.id)?.event?.method === spec.method);
    if (!node) continue;
    const body = emitEventBody(node, defs.get(node.id)!);
    if (!body.length) continue;
    const indented = body.map((l) => `      ${l}`).join('\n');
    contactBlocks.push(`        if (${spec.cond}) {\n${indented}\n        }`);
  }
  const contactSetup: string[] = [];
  if (contactBlocks.length) {
    imports.add('ColliderBehaviour');
    contactSetup.push(
      '    const _col = this.parent.getBehaviour(ColliderBehaviour);',
      '    if (_col) {',
      '      _col.contactEvents = true;',
      '      const _prevContact = _col.onContact;',
      '      _col.onContact = (_event, _otherCollider) => {',
      '        _prevContact?.(_event, _otherCollider);',
      '        const other = _otherCollider.parent;',
      '        const _isTrigger = _col.sensor || _otherCollider.sensor;',
      ...contactBlocks,
      '      };',
      '    }',
    );
  }

  // Collect custom scene-level event listeners (registered in onStart, unsubscribed in onStop).
  const customStart: string[] = [];
  const customStop: string[] = [];
  const customNodes = graph.nodes.filter((n) => defs.get(n.id)?.event?.method === 'custom');
  if (customNodes.length) {
    const entries: { eventName: string; body: string[]; fnName: string }[] = [];
    for (const node of customNodes) {
      const def = defs.get(node.id)!;
      const eventName = String(node.values['name'] ?? 'CustomEvent').trim();
      const body = emitEventBody(node, def);
      if (!eventName || !body.length) continue;
      entries.push({ eventName, body, fnName: `_evt_${node.id}` });
    }
    if (entries.length) {
      extraFields.push('private _vsUnsubs: (() => void)[] = [];');
      customStart.push(
        '    const _vsBus: Map<string, Set<(p: any) => void>> = ((this.scene as any).__vsEvents ??= new Map());',
      );
      for (const e of entries) {
        const indented = e.body.map((l) => `  ${l}`).join('\n');
        customStart.push(
          `    const ${e.fnName} = (payload: any) => {\n${indented}\n    };`,
          `    let _set_${e.fnName} = _vsBus.get(${JSON.stringify(e.eventName)});`,
          `    if (!_set_${e.fnName}) { _set_${e.fnName} = new Set(); _vsBus.set(${JSON.stringify(e.eventName)}, _set_${e.fnName}); }`,
          `    _set_${e.fnName}.add(${e.fnName});`,
          `    this._vsUnsubs.push(() => _set_${e.fnName}?.delete(${e.fnName}));`,
        );
      }
      customStop.push(
        '    for (const _unsub of this._vsUnsubs) _unsub();',
        '    this._vsUnsubs.length = 0;',
      );
    }
  }

  // Emit lifecycle methods in deterministic order.
  const methods: string[] = [];
  const startNode = graph.nodes.find((n) => defs.get(n.id)?.event?.method === 'onStart');
  const startBody = startNode ? emitEventBody(startNode, defs.get(startNode.id)!) : [];
  if (startBody.length || contactSetup.length || customStart.length) {
    methods.push(`  protected override onStart(): void {\n${[...contactSetup, ...customStart, ...startBody].join('\n')}\n  }`);
  }
  const updateNode = graph.nodes.find((n) => defs.get(n.id)?.event?.method === 'update');
  const updateBody = updateNode ? emitEventBody(updateNode, defs.get(updateNode.id)!) : [];
  if (updatePrelude.length || updateBody.length) {
    const prelude = updatePrelude.map((s) => `    ${s}`);
    methods.push(`  override update(elapsed: number): void {\n${[...prelude, ...updateBody].join('\n')}\n  }`);
  }
  const stopNode = graph.nodes.find((n) => defs.get(n.id)?.event?.method === 'onStop');
  const stopBody = stopNode ? emitEventBody(stopNode, defs.get(stopNode.id)!) : [];
  if (stopBody.length || customStop.length) {
    methods.push(`  protected override onStop(): void {\n${[...customStop, ...stopBody].join('\n')}\n  }`);
  }

  // Emit variable fields and their Inspector decorators.
  const fieldLines: string[] = [];
  for (const v of graph.variables) {
    if (!isValidIdentifier(v.name)) continue;
    if (v.exposed) {
      if (v.space && v.space > 0) {
        imports.add('space');
        fieldLines.push(`  @space(${v.space})`);
      }
      if (v.header?.trim()) {
        imports.add('header');
        fieldLines.push(`  @header(${JSON.stringify(v.header.trim())})`);
      }
      if (v.tooltip?.trim()) {
        imports.add('tooltip');
        fieldLines.push(`  @tooltip(${JSON.stringify(v.tooltip.trim())})`);
      }
      if (v.type === 'number' && v.range && Number.isFinite(v.range.min) && Number.isFinite(v.range.max)) {
        imports.add('range');
        const step = v.range.step && v.range.step > 0 ? `, ${v.range.step}` : '';
        fieldLines.push(`  @range(${v.range.min}, ${v.range.max}${step})`);
      }
      if (v.type === 'entity') {
        imports.add('entity');
        fieldLines.push('  @entity');
      }
      if (v.readOnly) {
        imports.add('readOnly');
        fieldLines.push('  @readOnly');
      }
      if (v.hidden) {
        imports.add('hidden');
        fieldLines.push('  @hidden');
      }
    }
    fieldLines.push(emitVariableField(v));
  }
  for (const decl of extraFields) fieldLines.push(`  ${decl}`);

  if (problems.length) {
    return { code: null, className, problems, portTypes };
  }

  const sortedImports = [...imports].sort();
  const sections: string[] = [
    `import { ${sortedImports.join(', ')} } from "omega-game-engine";`,
    '',
    `export class ${className} extends ScriptBehaviour {`,
    `  static metadata: ClassMetadata = {`,
    `    name: ${JSON.stringify(className)},`,
    `    type: ClassType.EntityBehaviour,`,
    `    path: ${JSON.stringify(graph.menuPath?.trim() || 'Scripts')},`,
    `    description: ${JSON.stringify(graph.description ?? '')},`,
    `  };`,
  ];

  if (fieldLines.length) {
    sections.push('', ...fieldLines);
  }
  if (methods.length) {
    sections.push('', methods.join('\n\n'));
  }
  sections.push('}', '');

  return { code: sections.join('\n'), className, problems, portTypes };
}

function emitVariableField(v: ScriptVariable): string {
  const field = variableFieldName(v);
  if (v.type === 'entity') return `  ${field}: any = undefined;`;
  return `  ${field} = ${tsLiteral(v.type, v.defaultValue)};`;
}
