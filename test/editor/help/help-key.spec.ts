import { TestBed } from '@angular/core/testing';
import { EditorGuide } from 'src/editor/help/editor-guide.service';
import { HelpKey } from 'src/editor/help/help-key.service';
import { testProviders } from '../../testing/test-providers';

describe('HelpKey', () => {
  let guide: jasmine.SpyObj<EditorGuide>;
  let page: HTMLElement;
  let stop: () => void;

  const press = (at: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key: 'F1', bubbles: true, cancelable: true, ...init });
    page.querySelector(at)!.dispatchEvent(event);
    return event;
  };

  beforeEach(() => {
    guide = jasmine.createSpyObj<EditorGuide>('EditorGuide', ['open', 'openInTab']);
    TestBed.configureTestingModule({ providers: [...testProviders, { provide: EditorGuide, useValue: guide }] });
    page = document.createElement('div');
    page.innerHTML = '<app-scene-tree></app-scene-tree><div class="monaco-editor"><i></i></div>';
    document.body.append(page);
    stop = TestBed.inject(HelpKey).listen();
  });

  afterEach(() => {
    stop();
    page.remove();
  });

  it('opens the page about where you are, in the editor', () => {
    page.append(document.createElement('app-editor'));
    expect(press('app-scene-tree').defaultPrevented).toBeTrue();
    expect(guide.open).toHaveBeenCalledOnceWith('scene/scene-tree');
  });

  it('opens it in a tab outside the scene editor', () => {
    press('app-scene-tree');
    expect(guide.openInTab).toHaveBeenCalledOnceWith('scene/scene-tree');
  });

  it('leaves the code editor its own F1, and other keys alone', () => {
    expect(press('.monaco-editor i').defaultPrevented).toBeFalse();
    press('app-scene-tree', { key: 'F2' });
    press('app-scene-tree', { ctrlKey: true });
    expect(guide.open).not.toHaveBeenCalled();
    expect(guide.openInTab).not.toHaveBeenCalled();
  });

  it('stops with the app', () => {
    stop();
    press('app-scene-tree');
    expect(guide.openInTab).not.toHaveBeenCalled();
  });
});
