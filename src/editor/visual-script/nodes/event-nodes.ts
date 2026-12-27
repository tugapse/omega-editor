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
];
