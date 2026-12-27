import { VsNodeDef } from './vs-node-definition';

export const INPUT_NODES: readonly VsNodeDef[] = [
  {
    type: 'input.key_down',
    category: 'input',
    labelKey: 'node.input_key_down',
    inputs: [{ id: 'key', labelKey: 'port.key', type: 'string', default: 'w' }],
    outputs: [{ id: 'down', labelKey: 'port.down', type: 'boolean' }],
    eval(ctx) {
      ctx.useImport('Keyboard');
      return { down: `Keyboard.isKeyDown(${ctx.input('key')})` };
    },
  },
  {
    type: 'input.key_pressed',
    category: 'input',
    labelKey: 'node.input_key_pressed',
    inputs: [{ id: 'key', labelKey: 'port.key', type: 'string', default: ' ' }],
    outputs: [{ id: 'pressed', labelKey: 'port.pressed', type: 'boolean' }],
    eval(ctx) {
      ctx.useImport('Keyboard');
      return { pressed: `Keyboard.isKeyPressed(${ctx.input('key')})` };
    },
  },
  {
    type: 'input.key_released',
    category: 'input',
    labelKey: 'node.input_key_released',
    inputs: [{ id: 'key', labelKey: 'port.key', type: 'string', default: ' ' }],
    outputs: [{ id: 'released', labelKey: 'port.released', type: 'boolean' }],
    eval(ctx) {
      ctx.useImport('Keyboard');
      return { released: `Keyboard.isKeyReleased(${ctx.input('key')})` };
    },
  },
  {
    type: 'input.mouse_button',
    category: 'input',
    labelKey: 'node.input_mouse_button',
    inputs: [{ id: 'button', labelKey: 'port.button', type: 'number', default: [0] }],
    outputs: [{ id: 'down', labelKey: 'port.down', type: 'boolean' }],
    eval(ctx) {
      ctx.useImport('Mouse');
      return { down: `Mouse.isMouseButtonDown(${ctx.input('button')})` };
    },
  },
  {
    type: 'input.action_down',
    category: 'input',
    labelKey: 'node.input_action_down',
    inputs: [{ id: 'action', labelKey: 'port.action', type: 'string', default: 'Jump' }],
    outputs: [{ id: 'down', labelKey: 'port.down', type: 'boolean' }],
    eval(ctx) {
      ctx.useImport('InputSystem');
      return { down: `InputSystem.isActionDown(${ctx.input('action')})` };
    },
  },
  {
    type: 'input.axis',
    category: 'input',
    labelKey: 'node.input_axis',
    inputs: [{ id: 'axis', labelKey: 'port.axis', type: 'string', default: 'Horizontal' }],
    outputs: [{ id: 'value', labelKey: 'port.value', type: 'number' }],
    eval(ctx) {
      ctx.useImport('InputSystem');
      return { value: `InputSystem.getAxis(${ctx.input('axis')})` };
    },
  },
];
