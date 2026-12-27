import { VsNodeDef } from './vs-node-definition';

export const SCENE_NODES: readonly VsNodeDef[] = [
  {
    type: 'scene.find_by_tag',
    category: 'scene',
    labelKey: 'node.scene_find_by_tag',
    inputs: [{ id: 'tag', labelKey: 'port.tag', type: 'string', default: '' }],
    outputs: [{ id: 'entities', labelKey: 'port.entities', type: 'list' }],
    eval: (ctx) => ({ entities: `(this.scene?.getEntitiesByTag(${ctx.input('tag')}) ?? [])` }),
  },
  {
    type: 'scene.find_behaviour',
    category: 'scene',
    labelKey: 'node.scene_find_behaviour',
    inputs: [{ id: 'name', labelKey: 'port.behaviour_name', type: 'string', default: '' }],
    outputs: [{ id: 'behaviour', labelKey: 'port.behaviour', type: 'behaviour' }],
    eval(ctx) {
      const n = ctx.input('name');
      return {
        behaviour: `this.scene?.objects.flatMap((o: any) => o.behaviours ?? []).find((b: any) => b.className === ${n} || b.constructor?.name === ${n})`,
      };
    },
  },
  {
    type: 'scene.find_behaviours',
    category: 'scene',
    labelKey: 'node.scene_find_behaviours',
    inputs: [{ id: 'name', labelKey: 'port.behaviour_name', type: 'string', default: '' }],
    outputs: [{ id: 'behaviours', labelKey: 'port.behaviours', type: 'list' }],
    eval(ctx) {
      const n = ctx.input('name');
      return {
        behaviours: `(this.scene?.objects.flatMap((o: any) => o.behaviours ?? []).filter((b: any) => b.className === ${n} || b.constructor?.name === ${n}) ?? [])`,
      };
    },
  },
  {
    type: 'scene.get_main_camera',
    category: 'scene',
    labelKey: 'node.scene_get_main_camera',
    inputs: [],
    outputs: [{ id: 'camera', labelKey: 'port.camera', type: 'entity' }],
    eval: () => ({
      camera: `(this.scene?.objects.find((o: any) => o.className === "Camera" && o.isMain) ?? this.scene?.objects.find((o: any) => o.className === "Camera"))`,
    }),
  },
];
