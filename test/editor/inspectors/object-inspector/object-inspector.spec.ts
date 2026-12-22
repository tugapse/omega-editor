import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { ObjectInspector } from 'src/editor/inspectors/object-inspector/object-inspector';

/**
 * @description Tests the ObjectInspector component to ensure it initializes correctly.
 * This suite verifies that the component can be created and that its basic structure is sound.
 */
describe('ObjectInspector', () => {
  let component: ObjectInspector;
  let fixture: ComponentFixture<ObjectInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment with necessary providers and imports the component.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObjectInspector],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObjectInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Verifies that the ObjectInspector component instance is successfully created.
   * @returns {void}
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});