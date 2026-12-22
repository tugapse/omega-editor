import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RangeFillDirective } from 'src/editor/shared/directives/range-fill.directive';

/**
 * @component
 * @description A host component used for testing the RangeFillDirective.
 * It provides a signal-backed input range element for testing purposes.
 */
@Component({
  imports: [RangeFillDirective],
  template: `<input type="range" min="10" max="30" [value]="value()" />`,
})
class Host {
  /**
   * @property {Signal<number>} value - The signal holding the current value of the range input.
   */
  readonly value = signal(15);
}

/**
 * @description Tests the RangeFillDirective.percent utility function.
 * This function calculates the percentage fill based on a given value and range boundaries.
 * @param {string} value - The current value (as a string).
 * @param {string} min - The minimum value of the range (as a string).
 * @param {string} max - The maximum value of the range (as a string).
 */
describe('RangeFillDirective.percent', () => {
  /**
   * @test
   * @description Verifies that RangeFillDirective.percent correctly maps a value within the specified min and max range.
   */
  it('maps the value between min and max', () => {
    expect(RangeFillDirective.percent('15', '10', '30')).toBe(25);
  });

  /**
   * @test
   * @description Verifies that if min and max are empty, the function defaults to using the provided value as the percentage.
   */
  it('uses the HTML defaults when min and max are empty', () => {
    expect(RangeFillDirective.percent('40', '', '')).toBe(40);
  });

  /**
   * @test
   * @description Tests boundary conditions, ensuring the result is clamped correctly and handles empty ranges.
   */
  it('clamps and guards against an empty range', () => {
    expect(RangeFillDirective.percent('50', '10', '30')).toBe(100);
    expect(RangeFillDirective.percent('5', '10', '10')).toBe(0);
  });
});

/**
 * @description Tests the RangeFillDirective to ensure it correctly applies CSS variables based on the bound value.
 */
describe('RangeFillDirective', () => {
  /**
   * @test
   * @description Checks if the directive correctly sets the --slider-pos CSS variable when the value is set.
   */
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