import { ContextMenuOption, ContextMenuRegistry } from 'src/editor/shell/context-menu/context-menu.model';
import { ContextMenuBuilder } from 'src/editor/shell/context-menu/context-menu-builder';

/**
 * @interface Ctx
 * @description Contextual data structure passed to menu options.
 */
interface Ctx {
  kind: string;
}

/**
 * @description Creates a standardized context menu option object.
 * @param {string} id - A unique identifier for the option.
 * @param {string} path - The path used for nesting in the menu structure.
 * @param {Partial<ContextMenuOption<Ctx>>} [extra={}] - Optional properties to override default behavior (e.g., order, visible, enabled).
 * @returns {ContextMenuOption<Ctx>} The fully constructed context menu option.
 */
const option = (id: string, path: string, extra: Partial<ContextMenuOption<Ctx>> = {}): ContextMenuOption<Ctx> => ({
  id,
  path,
  run: () => {},
  ...extra,
});

/**
 * @description Tests for the context menu model functionality, including path splitting, menu building,
 * visibility/enabling logic, execution context, and registry operations.
 */
describe('context menu model', () => {
  /**
   * @test
   * @description Verifies that the ContextMenuBuilder.splitPath function correctly splits paths by "/" and discards empty segments.
   */
  it('splits paths on "/" and drops empty parts', () => {
    expect(ContextMenuBuilder.splitPath(' A // B / ')).toEqual(['A', 'B']);
  });

  /**
   * @test
   * @description Tests the construction of a menu using ContextMenuBuilder.build, ensuring correct nesting and icon assignment based on paths.
   */
  it('nests options under submenus by path, with group icons', () => {
    const menu = ContextMenuBuilder.build(
      [option('a', 'Copy'), option('b', 'Camera/Align with view'), option('c', 'Camera/Reset')],
      { kind: 'x' },
      new Map([['Camera', 'fa-camera']]),
    );
    expect(menu.map((n) => n.label)).toEqual(['Copy', 'Camera']);
    expect(menu[1].icon).toBe('fa-camera');
    expect(menu[1].children!.map((n) => n.label)).toEqual(['Align with view', 'Reset']);
  });

  /**
   * @test
   * @description Checks that ContextMenuBuilder.build correctly filters options based on visibility and enabled status, and sorts them by order.
   */
  it('shows only visible options, sorted by order, and marks disabled ones', () => {
    const menu = ContextMenuBuilder.build(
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

  /**
   * @test
   * @description Confirms that the 'run' function of a menu option executes with the correct context object provided during menu building.
   */
  it('runs an option with the context it was built for', () => {
    let seen = '';
    const [node] = ContextMenuBuilder.build([option('a', 'A', { run: (c) => void (seen = c.kind) })], { kind: 'camera' });
    node.run!();
    expect(seen).toBe('camera');
  });

  /**
   * @test
   * @description Verifies the functionality of ContextMenuRegistry: registering, replacing an option with the same ID, and removing it.
   */
  it('registers, replaces and removes options', () => {
    const registry = new ContextMenuRegistry<Ctx>();
    const remove = registry.register(option('a', 'First'));
    registry.register(option('a', 'Second'));
    expect(registry.build({ kind: '' }).map((n) => n.label)).toEqual(['Second']);
    remove();
    expect(registry.build({ kind: '' })).toEqual([]);
  });
});