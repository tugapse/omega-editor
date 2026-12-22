import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColorInspector } from 'src/editor/inspectors/color-inspector/color-inspector';

/**
 * @description Tests the ColorInspector component to ensure it initializes correctly.
 * This suite verifies that the component can be created and instantiated within the testing environment.
 */
describe('ColorInspector', () => {
  let component: ColorInspector;
  let fixture: ComponentFixture<ColorInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment to include the ColorInspector module and compiles components.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorInspector]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ColorInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the ColorInspector component instance is successfully created.
   * @returns {void}
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});