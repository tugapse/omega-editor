import { TestBed } from '@angular/core/testing';
import { EditorGuide } from 'src/editor/help/editor-guide.service';
import { GuideWindow } from 'src/editor/help/guide-window/guide-window';
import { WindowService } from 'src/editor/shell/window/window.service';
import { testProviders } from '../../testing/test-providers';

describe('EditorGuide', () => {
  let guide: EditorGuide;
  let open: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    open = spyOn(TestBed.inject(WindowService), 'openOnce');
    guide = TestBed.inject(EditorGuide);
  });

  it('opens its window on the page asked for', () => {
    guide.open('scene/physics');
    expect(guide.page().url).toMatch(/\/assets\/help\/en-EN\/scene\/physics\.html$/);
    expect(open.calls.mostRecent().args[0].component).toBe(GuideWindow);
  });

  it('keeps the page it is on when none is asked for', () => {
    guide.open('scene/physics');
    const before = guide.page();
    guide.open();
    expect(guide.page()).toBe(before);
  });
});
