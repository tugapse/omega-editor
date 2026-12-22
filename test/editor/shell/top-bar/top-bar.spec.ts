import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { TopBar } from 'src/editor/shell/top-bar/top-bar';

/**
 * @description Test suite for the TopBar component.
 * This suite verifies that the TopBar component initializes correctly and is present.
 */
describe('TopBar', () => {
  let component: TopBar;
  let fixture: ComponentFixture<TopBar>;

  /**
   * @description Sets up the testing module before each test.
   * Configures TestBed with necessary imports and providers, then creates the component fixture.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopBar],
      providers: testProviders
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /**
   * @description Tests that the TopBar component instance is successfully created.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
