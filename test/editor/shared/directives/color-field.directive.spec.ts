import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ColorFieldDirective } from 'src/editor/shared/directives/color-field.directive';
import { PopoverPosition } from 'src/editor/shared/color-popover/popover-position';

@Component({
  imports: [ColorFieldDirective],
  template: `<input type="color" [value]="value" (input)="log.push('input ' + $any($event.target).value)" (change)="log.push('change')">`,
})
class Host {
  value = '#336699';
  log: string[] = [];
}

const popover = () => document.querySelector<HTMLElement>('editor-color-popover');

describe('colour fields', () => {
  it('place their picker inside the window', () => {
    const size = { width: 220, height: 250 }, view = { width: 1000, height: 600 };
    const at = (left: number, top: number) => PopoverPosition.beside({ left, top, right: left + 34, bottom: top + 22 }, size, view);
    expect(at(960, 100)).toEqual({ left: 772, top: 126 });
    expect(at(960, 500)).toEqual({ left: 772, top: 246 });
    expect(at(0, 100).left).toBe(8);
    expect(PopoverPosition.beside({ left: 0, top: 100, right: 34, bottom: 122 }, size, { width: 1000, height: 300 }).top).toBe(42);
  });

  it('open the picker without changing the colour, and send native events when it changes', () => {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.click();
    expect(popover()).not.toBeNull();
    expect(fixture.componentInstance.log).toEqual([]);

    const hex = popover()!.querySelector<HTMLInputElement>('input[type=text]')!;
    expect(hex.value).toBe('#336699');
    hex.value = 'FF8000';
    hex.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.log).toEqual(['input #ff8000', 'change']);

    const box = popover()!.querySelector('.color-area')!.getBoundingClientRect();
    const mouse = (type: string) => new MouseEvent(type, { bubbles: true, cancelable: true, clientX: box.left, clientY: box.top });
    popover()!.querySelector('.color-area')!.dispatchEvent(mouse('mousedown'));
    document.dispatchEvent(mouse('mouseup'));
    expect(fixture.componentInstance.log.slice(2)).toEqual(['input #ffffff', 'change']);

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(popover()).toBeNull();
    input.click();
    fixture.destroy();
    expect(popover()).toBeNull();
  });
});
