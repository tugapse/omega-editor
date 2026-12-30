import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditorStateService } from 'src/editor/core/editor-state.service';
import { ModelLoaderService } from 'src/editor/props/creator/model-loader.service';
import { PropCreatorComponent } from 'src/editor/props/creator/prop-creator.component';
import { PropFilesService } from 'src/editor/props/creator/prop-files.service';
import { PropPrefabService } from 'src/editor/props/prefab/prop-prefab.service';
import { PropDefaults } from 'src/editor/props/prop-defaults';
import { WorkspaceLayoutService } from 'src/editor/shell/docking/workspace-layout.service';
import { WindowService } from 'src/editor/shell/window/window.service';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { testProviders } from '../../../testing/test-providers';

const FILE = { id: 'p1', path: 'Props/Boulder.prop' };

/** Waits until something is so, for as long as the box may take. */
async function until(what: () => boolean): Promise<void> {
  for (let i = 0; i < 100 && !what(); i++) await new Promise((done) => setTimeout(done, 30));
  expect(what()).toBeTrue();
}

describe('PropCreatorComponent, in a window', () => {
  let fixture: ComponentFixture<PropCreatorComponent>;
  let finish: { resolve(): void; reject(e: Error): void };
  let save: jasmine.Spy;

  const page = (): HTMLElement => fixture.nativeElement;
  const box = () => { fixture.detectChanges(); return page().querySelector('editor-prop-saving-box .box'); };
  const pressSave = () => page().querySelector('.bar')!.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, cancelable: true }));

  beforeEach(async () => {
    save = jasmine.createSpy('save').and.callFake(() => new Promise<void>((resolve, reject) => (finish = { resolve, reject })));
    const files = { load: async () => PropDefaults.create('stone'), models: async () => [], save };
    await TestBed.configureTestingModule({ imports: [PropCreatorComponent], providers: [...testProviders, { provide: PropFilesService, useValue: files }, { provide: ModelLoaderService, useValue: {} }] }).compileComponents();
    TestBed.inject(EditorStateService).setActiveProject({ id: 'project' } as never);
    fixture = TestBed.createComponent(PropCreatorComponent);
    fixture.componentRef.setInput('file', FILE);
    fixture.detectChanges();
    await until(() => { fixture.detectChanges(); return !!page().querySelector('.panels'); });
  });

  afterEach(() => fixture.destroy());

  it('says it is saving in a box, does not close meanwhile, and the box goes once it is saved', async () => {
    expect(box()).toBeNull();
    pressSave();
    expect(box()?.classList).toContain('saving');
    expect(fixture.componentInstance.canClose()).toBeFalse();
    await until(() => save.calls.count() === 1);
    pressSave();
    finish.resolve();
    await until(() => !!box()?.classList.contains('saved'));
    expect(box()?.textContent).toContain(FILE.path);
    expect(fixture.componentInstance.canClose()).toBeTrue();
    await until(() => box() === null);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('asks in the editor before it closes with unsaved changes', async () => {
    const ask = spyOn(TestBed.inject(ConfirmationService), 'confirmDiscard').and.resolveTo(false);
    fixture.componentInstance['state'].update({ seed: 9 });
    expect(await fixture.componentInstance.canClose()).toBeFalse();
    expect(ask.calls.mostRecent().args[0]).toContain(FILE.path);
  });

  it('keeps the box of a failure, with the reason, until it is closed', async () => {
    pressSave();
    await until(() => save.calls.count() === 1);
    finish.reject(new Error('no room left'));
    await until(() => !!box()?.classList.contains('failed'));
    expect(box()?.textContent).toContain('no room left');
    page().querySelector<HTMLButtonElement>('editor-prop-saving-box button')!.click();
    expect(box()).toBeNull();
  });

  it('turns the preview with the right button, without the menu of the browser', () => {
    const menu = new MouseEvent('contextmenu', { button: 2, bubbles: true, cancelable: true });
    page().querySelector('editor-prop-preview canvas')!.dispatchEvent(menu);
    expect(menu.defaultPrevented).toBeTrue();
  });

  it('makes a prefab of what is saved: first it saves the changes', async () => {
    const create = spyOn(TestBed.inject(PropPrefabService), 'create').and.resolveTo({ id: 'f1', path: 'Props/Boulder.prefab' });
    const button = () => page().querySelectorAll<HTMLButtonElement>('.bar button')[1];
    button().click();
    await until(() => !!box()?.textContent?.includes('Props/Boulder.prefab'));
    expect(save).not.toHaveBeenCalled();
    fixture.componentInstance['state'].update({ seed: 9 });
    fixture.detectChanges();
    button().click();
    await until(() => save.calls.count() === 1);
    expect(create).toHaveBeenCalledTimes(1);
    finish.resolve();
    await until(() => create.calls.count() === 2);
  });

  it('has its settings as wide as they are made', () => {
    const layout = TestBed.inject(WorkspaceLayoutService), before = layout.sizes().propSide;
    layout.resize('propSide', 410);
    fixture.detectChanges();
    expect(page().querySelector<HTMLElement>('.panels')!.style.width).toBe('410px');
    expect(page().querySelector('editor-pane-resizer')).not.toBeNull();
    layout.resize('propSide', before);
  });

  it('opens each prop once', () => {
    const windows = jasmine.createSpyObj<WindowService>('WindowService', ['openOnceWhere']);
    PropCreatorComponent.open(windows, FILE);
    const [config, same] = windows.openOnceWhere.calls.mostRecent().args;
    expect(config.title).toBe('Boulder.prop');
    expect(same({ ...config, id: 'w', zIndex: 1 })).toBeTrue();
    expect(same({ ...config, id: 'w', zIndex: 1, inputs: { file: { ...FILE, id: 'p2' } } })).toBeFalse();
  });
});
