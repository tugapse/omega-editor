import { AfterViewInit, ApplicationRef, Component, ElementRef, inject, OnDestroy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';
import { DockService } from 'src/editor/shell/docking/dock.service';
import { WorkspaceLayoutService } from 'src/editor/shell/docking/workspace-layout.service';
import { WindowContents } from 'src/editor/shell/window/window-contents.service';
import { WindowService } from 'src/editor/shell/window/window.service';
import { WorkspaceComponent } from 'src/editor/shell/workspace/workspace';

@Component({ template: '<input>' })
class Content implements AfterViewInit, OnDestroy {
  static destroyed = 0;
  static stays = false;
  static onPage = false;
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  ngAfterViewInit(): void { Content.onPage = this.element.isConnected; }
  canClose = () => !Content.stays;
  ngOnDestroy(): void { Content.destroyed++; }
}

@Component({
  imports: [WorkspaceComponent],
  template: '<workspace [showRight]="false"><div leftSidebar id="tree"></div><div main id="scene"></div><div footer></div></workspace>',
})
class Host {}

describe('Docking in the workspace', () => {
  const setup = () => {
    const windows = TestBed.inject(WindowService);
    TestBed.inject(WindowContents);
    windows.open({ title: 'A', iconName: 'i', footer: '', component: Content, kind: 'a' });
    let id = '';
    windows.windows$.subscribe((l) => (id = l[0].id)).unsubscribe();
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const input = () => root.querySelector('input');
    return { windows, id, fixture, root, input };
  };

  beforeEach(() => {
    localStorage.removeItem('omg_workspace_layout');
    Content.destroyed = 0;
    Content.stays = false;
    TestBed.configureTestingModule({ providers: testProviders });
  });

  it('keeps what a window shows as it goes from one zone to another', () => {
    const { windows, id, fixture, root, input } = setup();
    windows.dock(id, 'right');
    fixture.detectChanges();
    const first = input()!;
    first.value = 'typed';
    expect(first.closest('editor-dock-pane')!.classList).toContain('side');
    windows.dock(id, 'split');
    fixture.detectChanges();
    expect(input()).toBe(first);
    expect(input()!.value).toBe('typed');
    expect(root.querySelector('editor-dock-pane.split')!.contains(input())).toBeTrue();
    expect(Content.destroyed).toBe(0);
    windows.close(id);
    fixture.detectChanges();
    expect(Content.destroyed).toBe(1);
    expect(root.querySelector('editor-dock-pane.split')).toBeNull();
  });

  it('shares a zone with its panel, and asking for the window shows it again', () => {
    const { windows, id, fixture, root } = setup();
    const dock = TestBed.inject(DockService);
    windows.dock(id, 'left');
    fixture.detectChanges();
    const own = () => root.querySelector('#tree')!.closest('.layer')!;
    expect(own().classList).toContain('hidden');
    dock.select('left', null);
    fixture.detectChanges();
    expect(own().classList).not.toContain('hidden');
    windows.focus(id);
    fixture.detectChanges();
    expect(own().classList).toContain('hidden');
  });

  it('puts a window on the page before what it shows starts', () => {
    const { windows, id } = setup();
    windows.close(id);
    TestBed.inject(WorkspaceLayoutService).setPlace('a', 'right');
    const page = document.body.appendChild(document.createElement('div'));
    const app = TestBed.inject(ApplicationRef);
    const host = app.bootstrap(Host, page);
    Content.onPage = false;
    windows.open({ title: 'B', iconName: 'i', footer: '', component: Content, kind: 'a' });
    app.tick();
    expect(Content.onPage).toBeTrue();
    host.destroy();
  });

  it('stays open when what it shows asks to', () => {
    const { windows, id } = setup();
    Content.stays = true;
    TestBed.inject(WindowContents).close(id);
    expect(windows.count).toBe(1);
  });

  it('sizes a pane with the bar beside it', () => {
    const { root, fixture } = setup();
    const bar = root.querySelector<HTMLElement>('editor-pane-resizer')!;
    spyOn(bar, 'setPointerCapture');
    const send = (type: string, clientX: number) => bar.dispatchEvent(new PointerEvent(type, { clientX, button: 0 }));
    send('pointerdown', 250);
    send('pointermove', 330);
    send('lostpointercapture', 330);
    send('pointermove', 500);
    fixture.detectChanges();
    expect(TestBed.inject(WorkspaceLayoutService).sizes().left).toBe(330);
    expect(new WorkspaceLayoutService().sizes().left).toBe(330);
  });

  it('remembers sizes, and ignores what it cannot use', () => {
    const layout = TestBed.inject(WorkspaceLayoutService);
    layout.resize('left', 10);
    layout.resize('right', 412);
    layout.save();
    expect(new WorkspaceLayoutService().sizes()).toEqual({ left: 50, right: 412, bottom: 240, split: 560, codeTree: 240 });
    localStorage.setItem('omg_workspace_layout', '{"sizes":{"left":"x"},"places":{"a":"roof"}}');
    const other = new WorkspaceLayoutService();
    expect([other.sizes().left, other.placeOf('a')]).toEqual([250, null]);
  });
});
