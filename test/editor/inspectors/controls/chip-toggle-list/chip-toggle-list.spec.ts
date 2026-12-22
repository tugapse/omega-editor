import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChipToggleList } from 'src/editor/inspectors/controls/chip-toggle-list/chip-toggle-list';

/**
 * @description Test suite for the ChipToggleList component.
 * This suite verifies that the component correctly renders chips based on input data,
 * handles active/disabled states, and emits the correct index when a chip is clicked.
 */
describe('ChipToggleList', () => {
  let component: ChipToggleList;
  let fixture: ComponentFixture<ChipToggleList>;

  /**
   * @description Sets up the testing module, creates the component fixture,
   * and initializes the component instance with sample input data.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChipToggleList],
    }).compileComponents();

    fixture = TestBed.createComponent(ChipToggleList);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      { label: 'Grass', active: true, disabled: true },
      { label: 'Rock', active: false },
    ]);
    fixture.detectChanges();
  });

  /**
   * @description Tests that the component renders the correct number of buttons
   * and that the active/disabled states match the provided input data.
   */
  it('should render all chip buttons with active and disabled states', () => {
    const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    expect(buttons.length).toBe(2);
    expect(buttons[0].classList.contains('on')).toBeTrue();
    expect(buttons[0].disabled).toBeTrue();
    expect(buttons[1].classList.contains('on')).toBeFalse();
    expect(buttons[1].disabled).toBeFalse();
  });

  /**
   * @description Tests that clicking a chip correctly triggers the emission
   * of its index via the toggleIndex output event.
   */
  it('should emit clicked chip index', () => {
    const spy = spyOn(component.toggleIndex, 'emit');
    const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    buttons[1].click();
    expect(spy).toHaveBeenCalledWith(1);
  });
});