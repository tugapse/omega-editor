import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Toggle } from 'src/app/components/toggle/toggle';

/**
 * @description Test suite for the Toggle component.
 * This suite verifies that the Toggle component initializes correctly and is present in the application.
 */
describe('Toggle', () => {
  let component: Toggle;
  let fixture: ComponentFixture<Toggle>;

  /**
   * @description Sets up the testing module before each test.
   * Configures TestBed with the necessary imports and compiles components.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Toggle]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Toggle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the Toggle component instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});