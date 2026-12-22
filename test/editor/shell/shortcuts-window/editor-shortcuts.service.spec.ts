import { TestBed } from '@angular/core/testing';
import { SceneEntity } from 'omega-game-engine';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { testProviders } from '../../../testing/test-providers';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorShortcutsService } from 'src/editor/shell/shortcuts-window/editor-shortcuts.service';

describe('EditorShortcutsService', () => {
  const entity = { uuid: 'a', name: 'A' } as SceneEntity;
  let actions: SceneTreeMenuService;
  let shortcuts: EditorShortcutsService;
  let area: HTMLElement;

  const press = (target: Element, key: string, init: KeyboardEventInit = { ctrlKey: true }) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event.defaultPrevented;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    actions = TestBed.inject(SceneTreeMenuService);
    actions.tree = { selectedEntities: () => [entity], primaryEntity: () => entity };
    for (const name of ['undo', 'redo', 'copy', 'cut', 'paste', 'duplicate', 'remove'] as const) spyOn(actions, name).and.resolveTo();
    shortcuts = TestBed.inject(EditorShortcutsService);
    shortcuts.start();
    area = document.createElement('div');
    area.innerHTML = '<canvas></canvas><input /><app-scene-tree><p></p></app-scene-tree>';
    document.body.appendChild(area);
  });
  afterEach(() => {
    shortcuts.stop();
    area.remove();
  });

  it('acts on the selection from the viewport', () => {
    const canvas = area.querySelector('canvas')!;
    expect(press(canvas, 'z')).toBeTrue();
    expect(actions.undo).toHaveBeenCalled();
    press(canvas, 'Z', { ctrlKey: true, shiftKey: true });
    expect(actions.redo).toHaveBeenCalled();
    press(canvas, 'd');
    expect(actions.duplicate).toHaveBeenCalledWith([entity]);
    press(canvas, 'Delete', {});
    expect(actions.remove).toHaveBeenCalledWith([entity]);
  });

  it('leaves text and the panels with shortcuts of their own alone', () => {
    expect(press(area.querySelector('input')!, 'z')).toBeFalse();
    expect(press(area.querySelector('p')!, 'z')).toBeFalse();
    expect(actions.undo).not.toHaveBeenCalled();
  });

  it('does nothing while the game plays', () => {
    TestBed.inject(EditorHostService).host = {
      playing: true, isPaused: false, isFullScreen: false, saveSceneToApi: async () => undefined, toggleFullscreen: () => undefined,
    };
    expect(press(area.querySelector('canvas')!, 'Delete', {})).toBeFalse();
    expect(actions.remove).not.toHaveBeenCalled();
  });
});
