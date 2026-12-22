import { TestBed } from '@angular/core/testing';
import { ProbeUpdate, ReflectionProbe, SceneEntity } from 'omega-game-engine';
import { ProbeEntities } from '@editor/scene/entities/probe-entities';
import { ProbeIcons } from '@editor/viewport/scene-editor/probe-icons';
import { SceneIcons } from '@editor/viewport/scene-editor/scene-icons';
import { testProviders } from '../../../testing/test-providers';
import { ReflectionProbeInspector } from 'src/editor/inspectors/reflection-probe-inspector/reflection-probe-inspector';

describe('ReflectionProbeInspector', () => {
  let entity: SceneEntity, probe: ReflectionProbe, el: HTMLElement;
  let refresh: () => void;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ReflectionProbeInspector], providers: testProviders });
    entity = ProbeEntities.create('Probe');
    probe = entity.getBehaviour(ReflectionProbe)!;
    const fixture = TestBed.createComponent(ReflectionProbeInspector);
    fixture.componentRef.setInput('probe', probe);
    refresh = () => fixture.detectChanges();
    refresh();
    el = fixture.nativeElement;
  });

  const set = (input: HTMLInputElement | HTMLSelectElement, value: string, event: string) => {
    input.value = value;
    input.dispatchEvent(new Event(event));
    refresh();
  };

  it('shows every setting, with a label from the catalog', () => {
    expect(el.querySelectorAll('input[type=range]').length).toBe(4);
    expect(el.textContent).not.toMatch(/(label|title|info|option|button)\./);
  });

  it('asks how many frames go by only when it renews every so many', () => {
    const [update, size] = Array.from(el.querySelectorAll('select'));
    set(update, String(ProbeUpdate.Frames), 'change');
    expect(probe.updateMode).toBe(ProbeUpdate.Frames);
    const ranges = el.querySelectorAll<HTMLInputElement>('input[type=range]');
    expect(ranges.length).toBe(5);
    expect(ranges[0].value).toBe('60');
    set(ranges[0], '10', 'input');
    expect(probe.everyFrames.value).toBe(10);
    set(size, '256', 'change');
    expect(probe.resolution).toBe(256);
  });

  it('photographs when asked', () => {
    el.querySelector<HTMLButtonElement>('button.capture')!.click();
    expect(probe.requested).toBeTrue();
  });

  it('has an icon, and its box in the Scene view is the entity\'s scale', () => {
    entity.transform.setLocalPosition(3, 0, 0);
    entity.transform.updateMatrices();
    expect(SceneIcons.has(entity)).toBeTrue();
    const x = ProbeIcons.reach(entity).flatMap((l) => l.points.map((p) => p[0]));
    expect([Math.min(...x), Math.max(...x)]).toEqual([-2, 8]);
  });
});
