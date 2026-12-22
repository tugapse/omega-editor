import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  AudioEmitterBehaviour, AudioFilter, AudioFilterNodes, AudioListenerBehaviour, ClassType, LowPassFilter, ObjectInstanciator,
  Scene, SceneEntity, UnknownAudioFilter,
} from 'omega-game-engine';
import { testProviders } from '../../../testing/test-providers';
import { AudioInspector } from 'src/editor/inspectors/audio-inspector/audio-inspector';
import { FilterList } from 'src/editor/inspectors/audio-inspector/filter-list/filter-list';
import { FilterFields } from 'src/editor/inspectors/audio-inspector/filter-list/filter-fields';
import { DistanceCurve } from 'src/editor/inspectors/audio-inspector/distance-curve/distance-curve';

class TremoloFilter extends AudioFilter {
  protected override _className = 'SlowTremoloFilter';
  speed = 5;
  waveShape = 'sine';
  stereo = true;
  build(ctx: BaseAudioContext): AudioFilterNodes {
    const node = ctx.createGain();
    return { input: node, output: node };
  }
  apply(): void {}
}

describe('AudioInspector', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [AudioInspector], providers: testProviders }));

  const show = (behaviour: AudioEmitterBehaviour | AudioListenerBehaviour): ComponentFixture<AudioInspector> => {
    const fixture = TestBed.createComponent(AudioInspector);
    fixture.componentRef.setInput('behaviour', behaviour);
    fixture.detectChanges();
    return fixture;
  };

  it('edits an emitter, and hides what does not count', () => {
    const emitter = new AudioEmitterBehaviour();
    const fixture = show(emitter);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('editor-distance-curve')).not.toBeNull();
    emitter.spatial = 0;
    emitter.clips = [{ name: 'boom', uri: 'asset://x' }];
    fixture.detectChanges();
    expect(el.querySelector('editor-distance-curve')).toBeNull();
    expect(el.querySelectorAll('.clip').length).toBe(1);
  });

  it('a listener says when another one comes first', () => {
    const scene = new Scene();
    const listeners = ['First', 'Second'].map((name) => {
      const entity = new SceneEntity(name);
      const listener = new AudioListenerBehaviour();
      entity.addBehaviour(listener);
      scene.addEntity(entity);
      return listener;
    });
    expect(show(listeners[0]).componentInstance.otherListener).toBeNull();
    expect(show(listeners[1]).componentInstance.otherListener).toBe('First');
    listeners[0].active = false;
    expect(show(listeners[1]).componentInstance.otherListener).toBeNull();
  });
});

describe('FilterList', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: testProviders }));

  const listOf = (...filters: AudioFilter[]) => {
    const list = TestBed.runInInjectionContext(() => new FilterList());
    list.owner = { filters };
    return list;
  };

  it('moves, removes, and replaces with a preset', () => {
    const [a, b] = [new LowPassFilter(), new LowPassFilter()];
    const list = listOf(a, b);
    list.move(0, 1);
    expect(list.owner.filters).toEqual([b, a]);
    list.remove(b);
    expect(list.owner.filters).toEqual([a]);
    const select = document.createElement('select');
    select.innerHTML = '<option value=""></option><option value="radio" selected></option>';
    list.usePreset({ target: select } as unknown as Event);
    expect(list.owner.filters.map((f) => f.className)).toEqual(['HighPassFilter', 'LowPassFilter', 'DistortionFilter']);
  });

  it('keeps a typed value within the field, and leaves it alone when it is not a number', () => {
    const filter = new LowPassFilter();
    const [frequency] = FilterFields.of(filter);
    const list = listOf(filter);
    const input = document.createElement('input');
    input.value = '999999';
    list.type(filter, frequency, { target: input } as unknown as Event);
    expect(filter.frequency).toBe(20000);
    input.value = '';
    list.type(filter, frequency, { target: input } as unknown as Event);
    expect(filter.frequency).toBe(20000);
    expect(input.value).toBe('20000');
  });

  it("lists a project's own filter with its fields", () => {
    ObjectInstanciator.addDependency('SlowTremoloFilter', () => new TremoloFilter(), {
      name: 'SlowTremoloFilter', type: ClassType.AudioFilter, path: '', description: '',
    });
    expect(listOf().available.map((f) => f.label)).toContain('Slow Tremolo');
    expect(FilterFields.label('SlowTremoloFilter')).toBe('Slow Tremolo');
    expect(FilterFields.of(new TremoloFilter()).map((f) => [f.key, f.kind, f.label])).toEqual([
      ['speed', 'number', 'speed'], ['waveShape', 'text', 'wave shape'], ['stereo', 'toggle', 'stereo'],
    ]);
  });

  it('shows no fields for a filter whose script is missing', () => {
    const unknown = new UnknownAudioFilter({ className: 'GoneFilter', speed: 3 } as never);
    expect(listOf(unknown).rows[0]).toEqual(jasmine.objectContaining({ label: 'Gone', unknown: true, fields: [] }));
  });

  it('a frequency slider goes in equal ratios', () => {
    const [field] = FilterFields.of(new LowPassFilter());
    const middle = (FilterFields.toSlider(field, 20) + FilterFields.toSlider(field, 20000)) / 2;
    expect(FilterFields.fromSlider(field, middle)).toBe(632);
    expect(FilterFields.fromSlider(field, FilterFields.toSlider(field, 440))).toBe(440);
  });
});

describe('DistanceCurve.curve', () => {
  it('starts at the top and ends at the bottom', () => {
    const points = DistanceCurve.curve(1, 20, 'linear').split(' ');
    expect(points[0]).toBe('0.0,0.0');
    expect(points.at(-1)).toBe('200.0,48.0');
  });
});
