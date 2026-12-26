import { TestBed } from '@angular/core/testing';
import { InputSettingsPage } from 'src/editor/project/input-settings/input-settings-page';
import { ProjectSettingsService } from 'src/editor/project/project-settings.service';
import { ProjectSettingsData } from 'src/runtime/project-settings';
import { testProviders } from '../../../testing/test-providers';

describe('Input settings page', () => {
  let project: ProjectSettingsService;
  let root: HTMLElement;
  let show: () => void;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    project = TestBed.inject(ProjectSettingsService);
    project.ready.set(true);
    const fixture = TestBed.createComponent(InputSettingsPage);
    root = fixture.nativeElement;
    document.body.append(root);
    show = () => fixture.detectChanges();
    show();
  });

  afterEach(() => {
    root.remove();
    ProjectSettingsData.apply(ProjectSettingsData.defaults());
  });

  const actions = () => project.settings().input.maps['gameplay'].actions;
  const jump = () => actions().find((a) => a.name === 'jump')!;
  const row = (name: string) => [...root.querySelectorAll<HTMLElement>('editor-input-action')].find((r) => r.querySelector<HTMLInputElement>('.name')!.value === name)!;
  const press = (key: string) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    document.body.dispatchEvent(event);
    show();
    return event;
  };

  it('adds the key pressed, and lets no one else have it', () => {
    let heard = 0;
    const hear = () => heard++;
    document.addEventListener('keydown', hear);
    row('jump').querySelector<HTMLButtonElement>('.add button')!.click();
    show();
    expect(press('Escape').defaultPrevented).toBe(true);
    expect(jump().bindings.at(-1)).toEqual({ device: 'keyboard', key: 'escape' });
    expect(heard).toBe(0);
    press('q');
    document.removeEventListener('keydown', hear);
    expect(heard).toBe(1);
    expect(jump().bindings.at(-1)).toEqual({ device: 'keyboard', key: 'escape' });
  });

  it('gives up when the mouse is pressed elsewhere', () => {
    const before = jump().bindings;
    row('jump').querySelector<HTMLButtonElement>('.add button')!.click();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    press('q');
    expect(jump().bindings).toEqual(before);
  });

  it('adds the mouse button pressed on it', () => {
    row('jump').querySelector<HTMLButtonElement>('.add button')!.click();
    row('jump').querySelector('.add button')!.dispatchEvent(new PointerEvent('pointerdown', { button: 2, bubbles: true, cancelable: true }));
    window.dispatchEvent(new PointerEvent('pointerup'));
    let clicks = 0;
    const elsewhere = document.createElement('button');
    elsewhere.onclick = () => clicks++;
    document.body.append(elsewhere);
    elsewhere.click();
    elsewhere.remove();
    expect(clicks).withContext('a click elsewhere right after').toBe(1);
    expect(jump().bindings.at(-1)).toEqual({ device: 'mouse', button: 2 });
  });

  it('keeps an action\'s name when another has the new one', () => {
    const box = row('jump').querySelector<HTMLInputElement>('.name')!;
    box.value = 'move';
    box.dispatchEvent(new Event('change'));
    show();
    expect(box.value).toBe('jump');
  });

  it('shows the map just made, and can start over with none', () => {
    const tabs = () => [...root.querySelectorAll<HTMLElement>('[role=tab]')];
    root.querySelector<HTMLButtonElement>('.maps button:last-child')!.click();
    show();
    expect(tabs().length).toBe(3);
    expect(tabs()[2].getAttribute('aria-selected')).toBe('true');
    project.change({ input: { ...project.settings().input, maps: {} } });
    show();
    root.querySelector<HTMLButtonElement>('.body > button:last-child')!.click();
    show();
    expect(tabs().length).toBe(2);
  });
});
