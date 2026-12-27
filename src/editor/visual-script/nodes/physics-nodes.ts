import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const PHYSICS_NODES: readonly VsNodeDef[] = [
  {
    type: 'physics.get_velocity',
    category: 'physics',
    labelKey: 'node.physics_get_velocity',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'velocity', labelKey: 'port.velocity', type: 'vec3' }],
    eval(ctx) {
      ctx.useImport('RigidBodyBehaviour');
      return { velocity: `Array.from(${targetExpr(ctx)}?.getBehaviour(RigidBodyBehaviour)?.getLinearVelocity() ?? [0, 0, 0])` };
    },
  },
  {
    type: 'physics.set_velocity',
    category: 'physics',
    labelKey: 'node.physics_set_velocity',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'velocity', labelKey: 'port.velocity', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('RigidBodyBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(RigidBodyBehaviour)?.setLinearVelocity(${ctx.input('velocity')} as any);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'physics.get_angular_velocity',
    category: 'physics',
    labelKey: 'node.physics_get_angular_velocity',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'velocity', labelKey: 'port.velocity', type: 'vec3' }],
    eval(ctx) {
      ctx.useImport('RigidBodyBehaviour');
      return { velocity: `Array.from(${targetExpr(ctx)}?.getBehaviour(RigidBodyBehaviour)?.getAngularVelocity() ?? [0, 0, 0])` };
    },
  },
  {
    type: 'physics.set_angular_velocity',
    category: 'physics',
    labelKey: 'node.physics_set_angular_velocity',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'velocity', labelKey: 'port.velocity', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('RigidBodyBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(RigidBodyBehaviour)?.setAngularVelocity(${ctx.input('velocity')} as any);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'physics.apply_impulse',
    category: 'physics',
    labelKey: 'node.physics_apply_impulse',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'impulse', labelKey: 'port.impulse', type: 'vec3', default: [0, 5, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('RigidBodyBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(RigidBodyBehaviour)?.applyImpulse(${ctx.input('impulse')} as any);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'physics.apply_torque_impulse',
    category: 'physics',
    labelKey: 'node.physics_apply_torque_impulse',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'impulse', labelKey: 'port.impulse', type: 'vec3', default: [0, 1, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('RigidBodyBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(RigidBodyBehaviour)?.applyTorqueImpulse(${ctx.input('impulse')} as any);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'physics.raycast',
    category: 'physics',
    labelKey: 'node.physics_raycast',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'origin', labelKey: 'port.origin', type: 'vec3', default: [0, 0, 0] },
      { id: 'direction', labelKey: 'port.direction', type: 'vec3', default: [0, -1, 0] },
      { id: 'maxDistance', labelKey: 'port.max_distance', type: 'number', default: [100] },
      { id: 'ignoreSelf', labelKey: 'port.ignore_self', type: 'boolean', default: true },
    ],
    outputs: [
      { id: 'hit', labelKey: 'port.hit', type: 'exec' },
      { id: 'miss', labelKey: 'port.miss', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'point', labelKey: 'port.point', type: 'vec3' },
      { id: 'normal', labelKey: 'port.normal', type: 'vec3' },
      { id: 'distance', labelKey: 'port.distance', type: 'number' },
    ],
    exec(ctx) {
      ctx.useImport('PhysicsWorld');
      const h = ctx.freshVar('hit');
      const ignore = `(${ctx.input('ignoreSelf')} ? this.parent : null)`;
      ctx.line(
        `const ${h} = PhysicsWorld.main?.raycast(${ctx.input('origin')} as any, ${ctx.input('direction')} as any, ${ctx.input('maxDistance')}, true, ${ignore});`,
      );
      ctx.setOutput('entity', `${h}?.entity`);
      ctx.setOutput('point', `Array.from(${h}?.point ?? [0, 0, 0])`);
      ctx.setOutput('normal', `Array.from(${h}?.normal ?? [0, 1, 0])`);
      ctx.setOutput('distance', `(${h}?.distance ?? 0)`);
      ctx.line(`if (${h}) {`);
      ctx.emitExec('hit');
      ctx.line('} else {');
      ctx.emitExec('miss');
      ctx.line('}');
    },
  },
];
