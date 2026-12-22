import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NumberRange } from 'omega-game-engine';
import { DefaultInspector } from 'src/editor/inspectors/default-inspector/default-inspector';

/**
 * @description Tests the DefaultInspector component to ensure it initializes correctly.
 * This suite verifies that the component can be created and instantiated without errors.
 */
describe('DefaultInspector', () => {
  let component: DefaultInspector;
  let fixture: ComponentFixture<DefaultInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment to include the DefaultInspector module.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultInspector]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DefaultInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Verifies that the DefaultInspector component instance is truthy after creation.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps a range as a range, with its limits, when its slider moves', () => {
    const range = new NumberRange(1, 0, 10, 0.5);
    component.item = { key: 'speed', type: 'range', value: range };
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    const emitted: unknown[] = [];
    component.change.subscribe((value) => emitted.push(value));
    const slider: HTMLInputElement = fixture.nativeElement.querySelector('input[type=range]');
    expect([slider.min, slider.max, slider.step]).toEqual(['0', '10', '0.5']);
    slider.value = '4';
    slider.dispatchEvent(new Event('input'));
    expect(emitted.find((value) => !(value instanceof Event))).toBe(range);
    expect(component.item.value).toBe(range);
    expect(range.value).toBe(4);
  });
});
