import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefaultInspector } from './default-inspector';

/**
 * @description Tests the DefaultInspector component to ensure it initializes correctly.
 * This suite verifies that the component can be created and instantiated without errors.
 */
describe('DefaultInspector', () => {
  let component: DefaultInspector;
  let fixture: ComponentFixture<DefaultInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment to include the DefaultInspector module.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultInspector]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DefaultInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Verifies that the DefaultInspector component instance is truthy after creation.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});