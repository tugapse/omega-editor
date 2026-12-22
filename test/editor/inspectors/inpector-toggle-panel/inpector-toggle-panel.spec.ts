import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InpectorTogglePanel } from 'src/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';

/**
 * @description Test suite for the InpectorTogglePanel component.
 * This suite verifies that the component initializes correctly and is present in the application.
 */
describe('InpectorTogglePanel', () => {
  let component: InpectorTogglePanel;
  let fixture: ComponentFixture<InpectorTogglePanel>;

  /**
   * @description Sets up the testing module before each test.
   * Configures TestBed to load the InpectorTogglePanel component and compiles necessary components.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InpectorTogglePanel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InpectorTogglePanel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the InpectorTogglePanel component instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});