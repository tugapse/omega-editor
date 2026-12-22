import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { MenuBar } from 'src/editor/shell/menu-bar/menu-bar';

describe('MenuBar', () => {
  let fixture: ComponentFixture<MenuBar>;
  let save: jasmine.Spy;
  let file: MenuNode[];

  const button = (id: string) => fixture.nativeElement.querySelector(`[data-menu="${id}"]`) as HTMLElement;
  const row = (id: string) => fixture.nativeElement.querySelector(`[data-id="${id}"]`) as HTMLElement | null;
  const fire = (target: EventTarget, type: string, init: MouseEventInit = {}) => {
    target.dispatchEvent(new MouseEvent(type, { bubbles: type !== 'mouseenter', cancelable: true, ...init }));
    fixture.detectChanges();
  };
  const press = (key: string) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(() => {
    save = jasmine.createSpy('save');
    file = [{ id: 'save', label: 'Save', run: save }, { id: 'off', label: 'Off', disabled: true, run: save }];
    fixture = TestBed.createComponent(MenuBar);
    fixture.componentRef.setInput('menus', [
      { id: 'file', label: 'File', items: () => file },
      { id: 'edit', label: 'Edit', items: () => [{ id: 'undo', label: 'Undo', checked: true }] },
    ]);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());

  it('opens on a press, not under the pointer', () => {
    fire(button('file'), 'mouseenter');
    expect(row('save')).toBeNull();
    fire(button('file'), 'mousedown');
    expect(row('save')).not.toBeNull();
    fire(button('file'), 'mouseup');
    fire(button('file'), 'click', { detail: 1 });
    expect(row('save')).not.toBeNull();
    fire(button('file'), 'mousedown');
    expect(row('save')).toBeNull();
  });

  it('changes menu under the pointer once one is open', () => {
    fire(button('file'), 'mousedown');
    fire(button('edit'), 'mouseenter');
    expect(row('save')).toBeNull();
    expect(row('undo')?.getAttribute('aria-checked')).toBe('true');
  });

  it('picks with a click, once, and closes', () => {
    fire(button('file'), 'mousedown');
    fire(button('file'), 'mouseup');
    fire(row('save')!, 'mousedown');
    fire(row('save')!, 'mouseup');
    fire(row('save')!, 'click', { detail: 1 });
    expect(save).toHaveBeenCalledTimes(1);
    expect(row('save')).toBeNull();
  });

  it('picks where a press that opened it is let go', () => {
    fire(button('file'), 'mousedown');
    fire(row('save')!, 'mouseup');
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('stays open on a disabled row, and closes on a press outside', () => {
    fire(button('file'), 'mousedown');
    fire(row('off')!, 'click', { detail: 1 });
    expect(save).not.toHaveBeenCalled();
    expect(row('off')).not.toBeNull();
    fire(document.body, 'mousedown');
    expect(row('off')).toBeNull();
  });

  it('works from the keyboard', () => {
    expect(press('F10').defaultPrevented).toBeTrue();
    press('ArrowRight');
    expect(row('undo')).not.toBeNull();
    press('ArrowRight');
    press('Enter');
    expect(save).toHaveBeenCalledTimes(1);
    expect(press('ArrowDown').defaultPrevented).toBeFalse();
  });

  it('asks for the rows each time it opens', () => {
    fire(button('file'), 'mousedown');
    press('Escape');
    expect(row('save')).toBeNull();
    file = [{ id: 'other', label: 'Other' }];
    fire(button('file'), 'mousedown');
    expect(row('other')).not.toBeNull();
  });
});
