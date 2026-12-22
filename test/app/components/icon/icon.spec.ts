import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Icon } from 'src/app/components/icon/icon';

/**
 * @description Test suite for the Icon component.
 * This suite verifies that the Icon component initializes correctly and is present in the application.
 */
describe('Icon', () => {
  let component: Icon;
  let fixture: ComponentFixture<Icon>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment to include the Icon component and creates the fixture.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Icon]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Icon);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the Icon component instance is successfully created.
   * @returns {void}
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});