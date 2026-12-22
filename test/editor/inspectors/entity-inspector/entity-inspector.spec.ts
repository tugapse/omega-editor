import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { EntityInspector } from 'src/editor/inspectors/entity-inspector/entity-inspector';

/**
 * @description Tests the EntityInspector component to ensure it initializes correctly.
 * This suite verifies that the component can be created and instantiated within the testing environment.
 */
describe('EntityInspector', () => {
  let component: EntityInspector;
  let fixture: ComponentFixture<EntityInspector>;

  /**
   * @description Sets up the testing module before each test.
   * Configures the testing environment with necessary providers and compiles the components.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EntityInspector],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(EntityInspector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the EntityInspector component instance is successfully created.
   * @returns {void}
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});