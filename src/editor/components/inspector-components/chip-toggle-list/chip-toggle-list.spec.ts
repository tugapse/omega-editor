import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChipToggleList } from './chip-toggle-list';

describe('ChipToggleList', () => {
  let component: ChipToggleList;
  let fixture: ComponentFixture<ChipToggleList>;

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

  it('should render all chip buttons with active and disabled states', () => {
    const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    expect(buttons.length).toBe(2);
    expect(buttons[0].classList.contains('on')).toBeTrue();
    expect(buttons[0].disabled).toBeTrue();
    expect(buttons[1].classList.contains('on')).toBeFalse();
    expect(buttons[1].disabled).toBeFalse();
  });

  it('should emit clicked chip index', () => {
    const spy = spyOn(component.toggleIndex, 'emit');
    const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    buttons[1].click();
    expect(spy).toHaveBeenCalledWith(1);
  });
});
