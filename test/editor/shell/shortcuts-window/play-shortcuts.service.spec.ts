import { TestBed } from '@angular/core/testing';
import { Scene } from 'omega-game-engine';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorService } from '@editor/core/editor.service';
import { PlayShortcutsService } from 'src/editor/shell/shortcuts-window/play-shortcuts.service';
import { testProviders } from '../../../testing/test-providers';

describe('PlayShortcutsService', () => {
  const scene = {} as Scene;
  let editor: EditorService;
  let shortcuts: PlayShortcutsService;
  let area: HTMLElement;

  const press = (key: string, selector = 'canvas', init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true, cancelable: true, ...init });
    area.querySelector(selector)!.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const game = (playing: boolean, isPaused = false) => {
    TestBed.inject(EditorHostService).host = {
      playing, isPaused, isFullScreen: false, saveSceneToApi: async () => undefined, toggleFullscreen: () => undefined,
    };
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    editor = TestBed.inject(EditorService);
    spyOnProperty(editor, 'scene').and.returnValue(scene);
    for (const name of ['requestScenePlay', 'requestScenePause', 'requestSceneStop'] as const) spyOn(editor, name);
    shortcuts = TestBed.inject(PlayShortcutsService);
    shortcuts.start();
    area = document.createElement('app-editor');
    area.innerHTML = '<canvas></canvas><input /><div role="dialog"><button></button></div>';
    document.body.appendChild(area);
  });
  afterEach(() => {
    shortcuts.stop();
    area.remove();
  });

  it('plays with Ctrl+P, pauses what plays, and goes on after a pause', () => {
    game(false);
    expect(press('p')).toBeTrue();
    expect(editor.requestScenePlay).toHaveBeenCalledOnceWith(scene);
    game(true);
    press('p', 'input');
    expect(editor.requestScenePause).toHaveBeenCalledOnceWith(scene);
    game(true, true);
    press('p');
    expect(editor.requestScenePlay).toHaveBeenCalledTimes(2);
  });

  it('stops with Ctrl+O, and never opens the browser\'s own window', () => {
    game(false);
    expect(press('o')).toBeTrue();
    expect(editor.requestSceneStop).not.toHaveBeenCalled();
    game(true);
    press('o');
    expect(editor.requestSceneStop).toHaveBeenCalledOnceWith(scene);
  });

  it('leaves the keys alone while the editor is kept aside', () => {
    game(true);
    const aside = area;
    area = document.createElement('main');
    area.innerHTML = '<canvas></canvas>';
    aside.replaceWith(area);
    expect(press('o')).toBeFalse();
  });

  it('does nothing in a dialog, when held down, or with other keys', () => {
    game(false);
    expect(press('p', '[role="dialog"] button')).toBeFalse();
    press('p', 'canvas', { repeat: true });
    expect(press('p', 'canvas', { ctrlKey: false })).toBeFalse();
    expect(press('p', 'canvas', { shiftKey: true })).toBeFalse();
    expect(editor.requestScenePlay).not.toHaveBeenCalled();
  });
});
