import { VsNodeDef } from './vs-node-definition';

export const EVENT_NODES: readonly VsNodeDef[] = [
  {
    type: 'event.start',
    category: 'event',
    labelKey: 'node.event_start',
    single: true,
    inputs: [],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    event: { method: 'onStart' },
  },
  {
    type: 'event.update',
    category: 'event',
    labelKey: 'node.event_update',
    single: true,
    inputs: [],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'elapsed', labelKey: 'port.elapsed', type: 'number' },
    ],
    event: { method: 'update', outputs: { elapsed: 'elapsed' } },
  },
  {
    type: 'event.stop',
    category: 'event',
    labelKey: 'node.event_stop',
    single: true,
    inputs: [],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    event: { method: 'onStop' },
  },
  {
    type: 'event.collision_enter',
    category: 'event',
    labelKey: 'node.event_collision_enter',
    single: true,
    inputs: [],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'other', labelKey: 'port.other', type: 'entity' },
    ],
    event: { method: 'collisionEnter', outputs: { other: 'other' } },
  },
  {
    type: 'event.collision_exit',
    category: 'event',
    labelKey: 'node.event_collision_exit',
    single: true,
    inputs: [],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'other', labelKey: 'port.other', type: 'entity' },
    ],
    event: { method: 'collisionExit', outputs: { other: 'other' } },
  },
  {
    type: 'event.trigger_enter',
    category: 'event',
    labelKey: 'node.event_trigger_enter',
    single: true,
    inputs: [],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'other', labelKey: 'port.other', type: 'entity' },
    ],
    event: { method: 'triggerEnter', outputs: { other: 'other' } },
  },
  {
    type: 'event.trigger_exit',
    category: 'event',
    labelKey: 'node.event_trigger_exit',
    single: true,
    inputs: [],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'other', labelKey: 'port.other', type: 'entity' },
    ],
    event: { method: 'triggerExit', outputs: { other: 'other' } },
  },
  {
    type: 'event.on_custom',
    category: 'event',
    labelKey: 'node.event_on_custom',
    inputs: [],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'payload', labelKey: 'port.payload', type: 'any' },
    ],
    settings: [{ id: 'name', labelKey: 'setting.event_name', kind: 'text', default: 'CustomEvent' }],
    specialize(node) {
      const name = String(node.values['name'] ?? '').trim();
      return name ? { ...this, label: `On "${name}"` } : this;
    },
    event: { method: 'custom', outputs: { payload: 'payload' } },
  },
  {
    type: 'event.emit_custom',
    category: 'event',
    labelKey: 'node.event_emit_custom',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'name', labelKey: 'port.name', type: 'string', default: 'CustomEvent' },
      { id: 'payload', labelKey: 'port.payload', type: 'any' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const bus = ctx.freshVar('bus');
      const set = ctx.freshVar('listeners');
      ctx.line(`const ${bus} = (this.scene as any)?.__vsEvents as Map<string, Set<(p: any) => void>> | undefined;`);
      ctx.line(`const ${set} = ${bus}?.get(${ctx.input('name')});`);
      ctx.line(`if (${set}) for (const _fn of [...${set}]) _fn(${ctx.input('payload')});`);
      ctx.emitExec('exec');
    },
  },
];
