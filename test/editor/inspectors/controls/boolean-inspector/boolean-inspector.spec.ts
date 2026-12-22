import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BooleanInspector } from 'src/editor/inspectors/controls/boolean-inspector/boolean-inspector';

/**
 * @description Tests the BooleanInspector component to ensure it initializes and functions correctly.
 * This suite verifies the basic instantiation of the component.
 */
describe('BooleanInspector', () => {
  let component: BooleanInspector;
  let fixture: ComponentFixture<BooleanInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment, creates the component fixture, and triggers change detection.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BooleanInspector]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BooleanInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the BooleanInspector component instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});