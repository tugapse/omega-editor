import { TestBed } from '@angular/core/testing';
import { MonacoService } from 'src/code-editor/monaco.service';
import { ScriptWindow } from 'src/code-editor/script-window/script-window';
import { testProviders } from '../testing/test-providers';

describe('ScriptWindow', () => {
  function show() {
    TestBed.configureTestingModule({ imports: [ScriptWindow], providers: [...testProviders, { provide: MonacoService, useValue: { loadDependencies: () => {} } }] });
    const fixture = TestBed.createComponent(ScriptWindow);
    fixture.componentRef.setInput('projectId', 'p');
    fixture.componentRef.setInput('path', 'Door.ts');
    fixture.detectChanges();
    const save = spyOn(fixture.componentInstance, 'save').and.resolveTo();
    const press = (handled = false) => {
      const event = new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, cancelable: true });
      if (handled) event.preventDefault();
      fixture.nativeElement.querySelector('.toolbar').dispatchEvent(event);
      return event;
    };
    return { el: fixture.nativeElement as HTMLElement, save, press };
  }

  it('is a window the page leaves Ctrl+S to', () => {
    expect(show().el.hasAttribute('data-saves-itself')).toBeTrue();
  });

  it('saves the script with Ctrl+S, once when the text already did', () => {
    const { save, press } = show();
    expect(press().defaultPrevented).toBeTrue();
    press(true);
    expect(save).toHaveBeenCalledTimes(1);
  });
});
