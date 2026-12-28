import { Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkspaceLayoutService } from 'src/editor/shell/docking/workspace-layout.service';
import { PaneResizer } from 'src/editor/shell/workspace/pane-resizer';

@Component({
  imports: [PaneResizer],
  template: `
    <div style="display: flex; width: 800px">
      <editor-pane-resizer class="side" pane="shaderSide" [after]="true" [keep]="240" />
    </div>
    <div style="display: flex; flex-direction: column; height: 500px">
      <editor-pane-resizer class="preview" pane="shaderPreview" [keep]="100" />
    </div>`,
})
class Panes {
  readonly layout = inject(WorkspaceLayoutService);
}

describe('PaneResizer', () => {
  let fixture: ComponentFixture<Panes>;

  beforeEach(() => {
    localStorage.removeItem('omg_workspace_layout');
    fixture = TestBed.createComponent(Panes);
    fixture.detectChanges();
  });

  afterEach(() => localStorage.removeItem('omg_workspace_layout'));

  function drag(bar: string, moves: Partial<PointerEventInit>[]): void {
    const el = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(`.${bar}`)!;
    spyOn(el, 'setPointerCapture');
    el.dispatchEvent(new PointerEvent('pointerdown', { button: 0, clientX: 0, clientY: 0 }));
    for (const at of moves) el.dispatchEvent(new PointerEvent('pointermove', at));
    el.dispatchEvent(new PointerEvent('lostpointercapture'));
  }

  it('sizes the preview by its height', () => {
    drag('preview', [{ clientX: 300, clientY: 60 }]);
    expect(fixture.componentInstance.layout.sizes().shaderPreview).toBe(290);
  });

  it('leaves the other panes their room', () => {
    drag('side', [{ clientX: -700 }]);
    expect(fixture.componentInstance.layout.sizes().shaderSide).toBe(560);
    drag('preview', [{ clientY: 900 }]);
    expect(fixture.componentInstance.layout.sizes().shaderPreview).toBe(400);
  });

  it('starts from the size in view when the window has shrunk', () => {
    const { layout } = fixture.componentInstance;
    layout.resize('shaderSide', 700);
    drag('side', [{ clientX: 10 }]);
    expect(layout.sizes().shaderSide).toBe(550);
  });
});
