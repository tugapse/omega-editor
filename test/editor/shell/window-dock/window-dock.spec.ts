import { TestBed } from '@angular/core/testing';
import { WindowService } from '@editor/shell/window/window.service';
import { WindowDock } from 'src/editor/shell/window-dock/window-dock';

describe('WindowDock', () => {
  it('lists the minimized windows and brings one back with a click', () => {
    const service = TestBed.inject(WindowService);
    class A {}
    class B {}
    service.open({ title: 'A', iconName: 'i', footer: '', component: A });
    service.open({ title: 'B', iconName: 'i', footer: '', component: B });
    const fixture = TestBed.createComponent(WindowDock);
    const buttons = () => {
      fixture.detectChanges();
      return [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    };
    expect(buttons()).toEqual([]);

    let id = '';
    service.windows$.subscribe((list) => (id = list[0].id)).unsubscribe();
    service.minimize(id);
    expect(buttons().map((b) => b.textContent!.trim())).toEqual(['A']);
    buttons()[0].click();
    expect(buttons()).toEqual([]);
    expect(service.hasMinimized).toBeFalse();
  });
});
