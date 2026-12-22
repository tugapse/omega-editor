import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnumInspector } from 'src/editor/inspectors/enum-inspector/enum-inspector';

/**
 * @description Test suite for the EnumInspector component.
 * This suite verifies that the EnumInspector component initializes correctly
 * and is available for use within the application.
 */
describe('EnumInspector', () => {
  let component: EnumInspector;
  let fixture: ComponentFixture<EnumInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment to include the EnumInspector module.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnumInspector]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnumInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the EnumInspector component instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});