import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThemeSelector } from 'src/editor/shell/theme-selector/theme-selector';

/**
 * @description Test suite for the ThemeSelector component.
 * This suite verifies that the component initializes correctly and is present in the testing environment.
 */
describe('ThemeSelector', () => {
  let component: ThemeSelector;
  let fixture: ComponentFixture<ThemeSelector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures TestBed to include the ThemeSelector component and compiles the necessary components.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThemeSelector]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThemeSelector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the ThemeSelector component instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});