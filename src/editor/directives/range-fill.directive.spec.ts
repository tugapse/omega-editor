import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RangeFillDirective, rangeFillPercent } from './range-fill.directive';

@Component({
  imports: [RangeFillDirective],
  template: `<input type="range" min="10" max="30" [value]="value()" />`,
})
class Host {
  readonly value = signal(15);
}

describe('rangeFillPercent', () => {
  it('maps the value between min and max', () => {
    expect(rangeFillPercent('15', '10', '30')).toBe(25);
  });

  it('uses the HTML defaults when min and max are empty', () => {
    expect(rangeFillPercent('40', '', '')).toBe(40);
  });

  it('clamps and guards against an empty range', () => {
    expect(rangeFillPercent('50', '10', '30')).toBe(100);
    expect(rangeFillPercent('5', '10', '10')).toBe(0);
  });
});

describe('RangeFillDirective', () => {
  it('sets --slider-pos from the bound value', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.style.getPropertyValue('--slider-pos')).toBe('25%');

    fixture.componentInstance.value.set(30);
    fixture.detectChanges();
    expect(input.style.getPropertyValue('--slider-pos')).toBe('100%');
  });
});
