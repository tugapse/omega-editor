import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { MenuNavigator, SUBMENU_DELAY } from 'src/editor/shell/popup-menu/menu-navigator';

const key = (name: string) => ({ key: name, ctrlKey: false, metaKey: false, altKey: false });

describe('MenuNavigator', () => {
  const items: MenuNode[] = [
    { id: 'undo', label: 'Undo', disabled: true },
    { id: 'cut', label: 'Cut' },
    { id: 'add', label: 'Add', children: [{ id: 'box', label: 'Box' }, { id: 'ball', label: 'Ball', children: [{ id: 'big', label: 'Big' }] }] },
    { id: 'none', label: 'None', children: [{ id: 'x', label: 'X' }], disabled: true },
    { id: 'agua', label: 'Água' },
  ];
  let nav: MenuNavigator;
  const lit = () => nav.levels().flatMap((level, l) => level.nodes.filter((_, i) => nav.isLit(l, i)).map((n) => n.id));

  beforeEach(() => {
    jasmine.clock().install();
    nav = new MenuNavigator();
    nav.reset(items);
  });
  afterEach(() => jasmine.clock().uninstall());

  it('lights nothing for the pointer, and the first usable row for the keyboard', () => {
    expect(lit()).toEqual([]);
    nav.reset(items, true);
    expect(lit()).toEqual(['cut']);
  });

  it('goes up and down past disabled rows and around the ends', () => {
    nav.key(key('ArrowDown'));
    expect(lit()).toEqual(['cut']);
    nav.key(key('ArrowUp'));
    expect(lit()).toEqual(['agua']);
    nav.key(key('ArrowUp'));
    expect(lit()).toEqual(['add']);
    nav.key(key('End'));
    expect(lit()).toEqual(['agua']);
    nav.key(key('Home'));
    expect(lit()).toEqual(['cut']);
  });

  it('starts from the bottom with the up arrow', () => {
    nav.key(key('ArrowUp'));
    expect(lit()).toEqual(['agua']);
  });

  it('enters and leaves submenus', () => {
    nav.key(key('a'));
    expect(nav.key(key('ArrowRight'))).toEqual({ kind: 'moved' });
    expect(lit()).toEqual(['add', 'box']);
    expect(nav.key(key('ArrowRight'))).toEqual({ kind: 'after' });
    expect(nav.key(key('ArrowLeft'))).toEqual({ kind: 'moved' });
    expect(nav.levels().length).toBe(1);
    expect(lit()).toEqual(['add']);
    expect(nav.key(key('ArrowLeft'))).toEqual({ kind: 'before' });
    expect(nav.key(key('Escape'))).toEqual({ kind: 'close' });
  });

  it('picks with Enter, and opens what has a submenu', () => {
    nav.key(key('c'));
    expect(nav.key(key('Enter'))).toEqual({ kind: 'pick', node: items[1] });
    nav.key(key('a'));
    expect(nav.key(key('Enter'))).toEqual({ kind: 'moved' });
    expect(lit()).toEqual(['add', 'box']);
  });

  it('goes by first letter, accents aside, one after the other', () => {
    nav.key(key('a'));
    expect(lit()).toEqual(['add']);
    nav.key(key('a'));
    expect(lit()).toEqual(['agua']);
  });

  it('leaves keys with Ctrl and keys it does not know alone', () => {
    expect(nav.key({ ...key('c'), ctrlKey: true })).toBeNull();
    expect(nav.key(key('F5'))).toBeNull();
  });

  it('opens a submenu under a resting pointer only', () => {
    nav.hover(0, 2);
    expect(nav.levels().length).toBe(1);
    jasmine.clock().tick(SUBMENU_DELAY - 1);
    nav.hover(0, 1);
    jasmine.clock().tick(SUBMENU_DELAY);
    expect(nav.levels().length).toBe(1);
    nav.hover(0, 2);
    jasmine.clock().tick(SUBMENU_DELAY);
    expect(nav.levels().length).toBe(2);
  });

  it('keeps a submenu open while the pointer crosses other rows to reach it', () => {
    nav.show(0, 2);
    nav.hover(0, 4);
    jasmine.clock().tick(SUBMENU_DELAY / 2);
    nav.hover(1, 0);
    jasmine.clock().tick(SUBMENU_DELAY);
    expect(nav.levels().length).toBe(2);
    nav.hover(0, 4);
    jasmine.clock().tick(SUBMENU_DELAY);
    expect(nav.levels().length).toBe(1);
  });

  it('does not open a disabled submenu', () => {
    nav.show(0, 3);
    expect(nav.levels().length).toBe(1);
  });
});
