import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

/**
 * @description The component under test for EditorInpector.
 * @type {EditorInpector}
 */
import { EditorInpector } from 'src/editor/inspectors/inpector-window/inpector';

/**
 * @description Test suite for the EditorInpector component.
 * @type {describe}
 */
describe('Inpector', () => {
  /**
   * @description Instance of the component being tested.
   * @type {EditorInpector}
   */
  let component: EditorInpector;
  /**
   * @description Fixture object used for component testing.
   * @type {ComponentFixture<EditorInpector>}
   */
  let fixture: ComponentFixture<EditorInpector>;

  /**
   * @description Sets up the testing module before each test.
   * @async
   * @returns {Promise<void>}
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditorInpector],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditorInpector);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Verifies that the component instance is successfully created.
   * @returns {void}
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});