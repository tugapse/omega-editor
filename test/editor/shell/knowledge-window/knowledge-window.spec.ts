import { TestBed } from '@angular/core/testing';
import { KnowledgeWindow } from 'src/editor/shell/knowledge-window/knowledge-window';

describe('KnowledgeWindow', () => {
  it('shows the viewer of the engine', () => {
    const fixture = TestBed.createComponent(KnowledgeWindow);
    fixture.detectChanges();
    const frame: HTMLIFrameElement = fixture.nativeElement.querySelector('iframe');
    expect(frame.src).toBe('https://tugapse.github.io/omega-game-engine/knowledge/');
  });
});
