import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KnowledgeWindow } from 'src/editor/shell/knowledge-window/knowledge-window';

describe('KnowledgeWindow', () => {
  let fixture: ComponentFixture<KnowledgeWindow>;
  let frame: HTMLIFrameElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(KnowledgeWindow);
    fixture.detectChanges();
    frame = fixture.nativeElement.querySelector('iframe');
  });

  it('shows the viewer of the engine', () => {
    expect(frame.getAttribute('src')).toBe('https://tugapse.github.io/omega-game-engine/knowledge/');
  });

  it('lets the pointer through the frame while something is dragged', () => {
    const passive = () => {
      fixture.detectChanges();
      return frame.classList.contains('passive');
    };
    window.dispatchEvent(new PointerEvent('pointerdown'));
    expect(passive()).toBeTrue();
    window.dispatchEvent(new PointerEvent('pointerup'));
    expect(passive()).toBeFalse();
  });
});
