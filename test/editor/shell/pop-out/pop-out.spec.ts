import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';
import { BrowserWindow } from 'src/editor/shell/pop-out/browser-window';
import { PopOutService } from 'src/editor/shell/pop-out/pop-out.service';
import { ToastService } from 'src/editor/shell/toast/toast.service';
import { WindowService } from 'src/editor/shell/window/window.service';

@Component({ template: '<button>x</button>' })
class Content {}

describe('PopOutService', () => {
  let frame: HTMLIFrameElement;
  let windows: WindowService;
  let popOut: PopOutService;
  let id: string;

  beforeEach(() => {
    localStorage.removeItem('omg_workspace_layout');
    TestBed.configureTestingModule({ providers: testProviders });
    // An iframe stands for the browser window: a page of its own, too.
    frame = document.createElement('iframe');
    document.body.append(frame);
    windows = TestBed.inject(WindowService);
    popOut = TestBed.inject(PopOutService);
    windows.open({ title: 'A', iconName: 'i', footer: '', component: Content });
    windows.windows$.subscribe((l) => (id = l[0].id)).unsubscribe();
    windows.dock(id, 'right');
  });

  afterEach(() => {
    windows.closeAll();
    frame.remove();
  });

  const place = () => windows.find(id)?.place;

  it('moves a window out and back to where it was', async () => {
    const page = frame.contentWindow!;
    const style = document.head.appendChild(document.createElement('style'));
    style.sheet!.insertRule('.added-by-code { color: red; }');
    spyOn(BrowserWindow, 'open').and.resolveTo({ page, bare: false });
    await popOut.open(id);
    expect(place()).toBe('popout');
    expect(popOut.any).toBeTrue();
    const button = page.document.querySelector('button')!;
    expect(button).not.toBeNull();
    expect(page.document.head.textContent).withContext('rules added by code go too').toContain('.added-by-code');
    style.remove();

    let target: EventTarget | null = null;
    const listen = (e: Event) => { target = e.target; e.preventDefault(); };
    document.addEventListener('keydown', listen);
    const key = new KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true });
    button.dispatchEvent(key);
    document.removeEventListener('keydown', listen);
    expect(target as unknown).withContext('the editor sees where the key was pressed').toBe(button);
    expect(key.defaultPrevented).toBeTrue();

    spyOn(page.document, 'hasFocus').and.returnValue(true);
    button.focus();
    expect(document.activeElement).withContext('the focus out there is known here').toBe(button);

    page.dispatchEvent(new Event('pagehide'));
    expect(Object.hasOwn(document, 'activeElement')).toBeFalse();
    expect(place()).toBe('right');
    expect(button.ownerDocument).toBe(document);
    expect(popOut.any).toBeFalse();
  });

  it('minimizes a window without buttons, and maximizes it as an ordinary one', async () => {
    const page = frame.contentWindow!;
    const other = document.body.appendChild(document.createElement('iframe'));
    spyOn(BrowserWindow, 'open').and.resolveTo({ page, bare: true });
    spyOn(BrowserWindow, 'openMaximized').and.returnValue(other.contentWindow);
    const resize = spyOn(page, 'resizeTo');
    await popOut.open(id);
    const content = page.document.querySelector('button:not(editor-pop-out-bar button)');
    const buttons = () => [...page.document.querySelectorAll<HTMLElement>('editor-pop-out-bar button')];
    TestBed.tick();
    expect(buttons().map((b) => b.title)).toEqual(['Minimize window', 'Maximize, in an ordinary browser window']);
    buttons()[0].click();
    expect(resize.calls.mostRecent().args[0] as unknown).toBe(320);
    expect(buttons()[0].title).toBe('Restore window');
    buttons()[0].click();
    expect(resize.calls.mostRecent().args as unknown[]).toEqual([page.outerWidth, page.outerHeight]);

    buttons()[1].click();
    expect(other.contentDocument!.querySelector('button')).withContext('the same content, moved').toBe(content as HTMLButtonElement);
    expect(other.contentDocument!.querySelector('editor-pop-out-bar')).toBeNull();
    expect(place()).toBe('popout');
    other.contentWindow!.dispatchEvent(new Event('pagehide'));
    expect(place()).toBe('right');
    other.remove();
  });

  it('says so when the browser does not let it open', async () => {
    spyOn(BrowserWindow, 'open').and.resolveTo(null);
    await popOut.open(id);
    expect(place()).toBe('right');
    expect(TestBed.inject(ToastService).message()).toContain('popups');
  });
});
