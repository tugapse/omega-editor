import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InspectorSubsection } from 'src/editor/inspectors/controls/inspector-subsection/inspector-subsection';

/**
 * @description Tests the InspectorSubsection component functionality.
 * This suite verifies that the component initializes correctly, handles state changes
 * like toggling its folded state via the header, and correctly displays a dirty indicator
 * when the 'dirty' input property is set to true.
 */
describe('InspectorSubsection', () => {
  let component: InspectorSubsection;
  let fixture: ComponentFixture<InspectorSubsection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InspectorSubsection],
    }).compileComponents();

    fixture = TestBed.createComponent(InspectorSubsection);
    component = fixture.componentInstance;
    component.title = 'Section';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit toggled folded state on header click', () => {
    const spy = spyOn(component.foldedChange, 'emit');
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.sub-head');
    btn.click();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('should show dirty indicator when dirty is true', () => {
    fixture.componentRef.setInput('dirty', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dot')).toBeTruthy();
  });
});