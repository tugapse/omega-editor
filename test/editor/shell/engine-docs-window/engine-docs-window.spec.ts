import { TestBed } from '@angular/core/testing';
import { EngineDocsWindow } from 'src/editor/shell/engine-docs-window/engine-docs-window';

describe('EngineDocsWindow', () => {
  it('shows the documentation of the engine', () => {
    const fixture = TestBed.createComponent(EngineDocsWindow);
    fixture.detectChanges();
    const frame: HTMLIFrameElement = fixture.nativeElement.querySelector('iframe');
    expect(frame.src).toBe('https://tugapse.github.io/omega-game-engine/');
  });
});
