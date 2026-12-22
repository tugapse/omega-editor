import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DropdownComponent } from 'src/app/components/dropdown/dropdown';

/**
 * @description Tests the DropdownComponent to ensure it initializes and functions correctly.
 * This suite verifies the basic instantiation of the component.
 */
describe('Dropdown', () => {
  let component: DropdownComponent;
  let fixture: ComponentFixture<DropdownComponent>;

  /**
   * @description Sets up the testing module before each test.
   * Configures TestBed with the necessary imports and compiles components.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DropdownComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the DropdownComponent instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});