import { TestBed } from '@angular/core/testing';
import { EditorHost, EditorHostService } from '@editor/core/editor-host.service';
import { WindowService } from 'src/editor/shell/window/window.service';
import { ViewportPace } from 'src/editor/viewport/canvas/viewport-pace.service';
import { testProviders } from '../../../testing/test-providers';

class Content {}

describe('ViewportPace', () => {
  let windows: WindowService;
  let pace: ViewportPace;
  let id: string;

  beforeEach(() => {
    localStorage.removeItem('omg_workspace_layout');
    TestBed.configureTestingModule({ providers: testProviders });
    windows = TestBed.inject(WindowService);
    pace = TestBed.inject(ViewportPace);
    id = windows.open({ title: 't', iconName: 'i', footer: '', component: Content });
  });

  /** How many of a second's frames are drawn. */
  const frames = (from: number) => {
    let drawn = 0;
    for (let i = 0; i < 60; i++) {
      const now = from + i * 16;
      if (pace.next(now) !== 'draw') continue;
      pace.drawn(now);
      drawn++;
    }
    return drawn;
  };

  it('draws a few times a second behind a window in use, and at full speed once it is put aside', () => {
    expect(frames(0)).toBe(4);
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(frames(1000)).toBe(60);
    windows.focus(id);
    windows.minimize(id);
    expect(frames(2000)).toBe(60);
  });

  it('does nothing while covered, except a frame that is asked for', () => {
    windows.maximize(id, true);
    expect(frames(0)).toBe(0);
    pace.wake();
    expect([pace.next(900), pace.next(908)]).withContext('until it is drawn').toEqual(['draw', 'draw']);
    expect(frames(1000)).toBe(1);
    windows.dock(id, 'center');
    expect(frames(2000)).toBe(0);
    windows.dock(id, 'split');
    expect(frames(3000)).toBe(60);
  });

  it('lets a game go on', () => {
    TestBed.inject(EditorHostService).host = { playing: true } as EditorHost;
    expect(pace.next(0)).toBe('draw');
    expect(pace.next(16)).toBe('draw');
    windows.maximize(id, true);
    expect(pace.next(32)).toBe('update');
  });
});
