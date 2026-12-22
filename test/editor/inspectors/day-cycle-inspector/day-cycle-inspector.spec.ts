import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DirectionalLight, Scene, SunBehaviour } from 'omega-game-engine';
import { testProviders } from '../../../testing/test-providers';
import { DayCycleInspector } from 'src/editor/inspectors/day-cycle-inspector/day-cycle-inspector';
import { DAY_SECTIONS } from 'src/editor/inspectors/day-cycle-inspector/day-fields';
import { DayTarget } from 'src/editor/inspectors/day-cycle-inspector/day-target';

describe('DayCycleInspector', () => {
  let sun: SunBehaviour, light: DirectionalLight, fixture: ComponentFixture<DayCycleInspector>, el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [DayCycleInspector], providers: testProviders });
    const scene = new Scene();
    light = new DirectionalLight('Light');
    light.addBehaviour((sun = new SunBehaviour()));
    scene.addEntity(light);
    fixture = TestBed.createComponent(DayCycleInspector);
    fixture.componentRef.setInput('sun', sun);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  const titles = () => [...el.querySelectorAll('h5')].map((h) => h.textContent);

  it('finds every setting it shows in the day cycle', () => {
    const day = new DayTarget(sun);
    for (const { at } of DAY_SECTIONS.flatMap((s) => s.fields)) expect(day.has(at)).withContext(at).toBeTrue();
    expect(el.textContent).not.toMatch(/(label|title|info|option)\./);
  });

  it('moves the sun with the time, while the game is stopped', () => {
    const time = el.querySelector<HTMLInputElement>('input[type=range]')!;
    for (const [hour, up] of [['12', 0.725], ['18', 0]] as const) {
      time.value = hour;
      time.dispatchEvent(new Event('input'));
      expect(light.transform.worldPosition[1]).toBeCloseTo(up, 3);
    }
  });

  it('has the colours of the light and the sky only where they count', () => {
    expect(titles()).toContain('Colours of the sky');
    const mode = spyOnProperty(DayTarget.prototype, 'mode').and.returnValue('atmosphere');
    fixture.detectChanges();
    expect(titles()).toEqual(['Day', 'Moon', 'Light', 'Shadows', 'Hours']);
    sun.sun.colorFromSky = false;
    fixture.detectChanges();
    expect(titles()).toContain('Colours of the light');
    mode.and.returnValue('picture');
    fixture.detectChanges();
    expect(titles()).not.toContain('Colours of the sky');
  });
});
