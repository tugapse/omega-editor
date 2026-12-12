import { buildMenu, ContextMenuOption, ContextMenuRegistry, splitMenuPath } from './context-menu.model';

interface Ctx {
  kind: string;
}

const option = (id: string, path: string, extra: Partial<ContextMenuOption<Ctx>> = {}): ContextMenuOption<Ctx> => ({
  id,
  path,
  run: () => {},
  ...extra,
});

describe('context menu model', () => {
  it('splits paths on "/" and drops empty parts', () => {
    expect(splitMenuPath(' A // B / ')).toEqual(['A', 'B']);
  });

  it('nests options under submenus by path, with group icons', () => {
    const menu = buildMenu(
      [option('a', 'Copy'), option('b', 'Camera/Align with view'), option('c', 'Camera/Reset')],
      { kind: 'x' },
      new Map([['Camera', 'fa-camera']]),
    );
    expect(menu.map((n) => n.label)).toEqual(['Copy', 'Camera']);
    expect(menu[1].icon).toBe('fa-camera');
    expect(menu[1].children!.map((n) => n.label)).toEqual(['Align with view', 'Reset']);
  });

  it('shows only visible options, sorted by order, and marks disabled ones', () => {
    const menu = buildMenu(
      [
        option('late', 'Late', { order: 200 }),
        option('hidden', 'Hidden', { visible: (c) => c.kind === 'camera' }),
        option('off', 'Off', { enabled: () => false }),
      ],
      { kind: 'mesh' },
    );
    expect(menu.map((n) => n.id)).toEqual(['off', 'late']);
    expect(menu[0].disabled).toBeTrue();
  });

  it('runs an option with the context it was built for', () => {
    let seen = '';
    const [node] = buildMenu([option('a', 'A', { run: (c) => void (seen = c.kind) })], { kind: 'camera' });
    node.run!();
    expect(seen).toBe('camera');
  });

  it('registers, replaces and removes options', () => {
    const registry = new ContextMenuRegistry<Ctx>();
    const remove = registry.register(option('a', 'First'));
    registry.register(option('a', 'Second'));
    expect(registry.build({ kind: '' }).map((n) => n.label)).toEqual(['Second']);
    remove();
    expect(registry.build({ kind: '' })).toEqual([]);
  });
});
