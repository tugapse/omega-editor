import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';
import { ColorPickerComponent } from 'src/app/components/color-picker/color-picker';

describe('ColorPickerComponent', () => {
  /** Moves the mouse over the page; whether the browser may go on with it, as it does to drag a slider. */
  const move = () => document.dispatchEvent(new MouseEvent('mousemove', { cancelable: true, bubbles: true }));

  it('takes the mouse only while its own colour is dragged', () => {
    TestBed.configureTestingModule({ imports: [ColorPickerComponent], providers: testProviders });
    const fixture = TestBed.createComponent(ColorPickerComponent);
    fixture.detectChanges();
    expect(move()).toBeTrue();
    fixture.componentInstance.onHueSliderMousedown(new MouseEvent('mousedown', { cancelable: true }));
    expect(move()).toBeFalse();
    document.dispatchEvent(new MouseEvent('mouseup'));
    expect(move()).toBeTrue();
  });
});
