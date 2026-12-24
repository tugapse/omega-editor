import { TestBed } from '@angular/core/testing';
import { EngineGuideWindow } from 'src/editor/shell/engine-guide-window/engine-guide-window';

describe('EngineGuideWindow', () => {
  it('shows the guide of the engine', () => {
    const fixture = TestBed.createComponent(EngineGuideWindow);
    fixture.detectChanges();
    const frame: HTMLIFrameElement = fixture.nativeElement.querySelector('iframe');
    expect(frame.src).toBe('https://tugapse.github.io/omega-game-engine/guide/');
  });
});
