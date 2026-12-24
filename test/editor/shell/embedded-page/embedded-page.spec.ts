import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmbeddedPage } from 'src/editor/shell/embedded-page/embedded-page';

describe('EmbeddedPage', () => {
  let fixture: ComponentFixture<EmbeddedPage>;
  let frame: HTMLIFrameElement;

  const show = (url: string) => {
    fixture.componentRef.setInput('page', { url });
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(EmbeddedPage);
    fixture.componentRef.setInput('title', 'A page');
    show('about:blank#one');
    frame = fixture.nativeElement.querySelector('iframe');
  });

  it('shows the page asked for, and the next one in the same frame', () => {
    expect(frame.getAttribute('src')).toBe('about:blank#one');
    show('about:blank#two');
    expect(frame.getAttribute('src')).toBe('about:blank#two');
    expect(fixture.nativeElement.querySelector('iframe')).toBe(frame);
  });

  it('goes back to a page when it is asked for again', () => {
    const src = spyOnProperty(frame, 'src', 'set');
    show('about:blank#one');
    expect(src).toHaveBeenCalledOnceWith('about:blank#one');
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
