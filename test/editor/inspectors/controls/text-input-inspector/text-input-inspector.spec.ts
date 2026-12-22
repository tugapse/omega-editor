import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextInputInspector } from 'src/editor/inspectors/controls/text-input-inspector/text-input-inspector';

/**
 * @description Tests the TextInputInspector component to ensure it initializes correctly.
 */
describe('TextInputInspector', () => {
  let component: TextInputInspector;
  let fixture: ComponentFixture<TextInputInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment, creates the component fixture, and triggers change detection.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextInputInspector]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TextInputInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Verifies that the TextInputInspector component instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});