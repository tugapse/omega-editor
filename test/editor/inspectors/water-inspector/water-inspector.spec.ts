import { TestBed } from '@angular/core/testing';
import { SceneEntity, WaterBehaviour } from 'omega-game-engine';
import { WaterEntities } from '@editor/scene/entities/water-entities';
import { testProviders } from '../../../testing/test-providers';
import { WaterTarget } from 'src/editor/inspectors/water-inspector/water-target';
import { WATER_SECTIONS } from 'src/editor/inspectors/water-inspector/water-fields';
import { WaterInspector } from 'src/editor/inspectors/water-inspector/water-inspector';

describe('WaterInspector', () => {
  let entity: SceneEntity, water: WaterBehaviour, el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [WaterInspector], providers: testProviders });
    entity = WaterEntities.create(document.createElement('canvas').getContext('webgl2')!, 'Water');
    water = entity.getBehaviour(WaterBehaviour)!;
    const fixture = TestBed.createComponent(WaterInspector);
    fixture.componentRef.setInput('water', water);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  it('shows every setting, with a label from the catalog', () => {
    const fields = WATER_SECTIONS.flatMap((s) => s.fields);
    expect(el.querySelectorAll('input[type=range]').length).toBe(fields.filter((f) => f.kind === 'number').length);
    expect(el.querySelectorAll('input[type=color]').length).toBe(4);
    expect(el.textContent).not.toMatch(/(label|title|info)\./);
  });

  it('every default fits its slider', () => {
    for (const f of WATER_SECTIONS.flatMap((s) => s.fields))
      if (f.kind === 'number') expect(Number(new WaterTarget(water).get(f.at))).withContext(f.at).toBeGreaterThanOrEqual(f.min);
  });

  it('changes the water', () => {
    type(el.querySelector('input[type=range]')!, '1.5');
    type(el.querySelector('input[type=color]')!, '#ff8000');
    expect(water.waveHeight).toBe(1.5);
    expect([water.shallowColor.r, water.shallowColor.b]).toEqual([1, 0]);
    expect(water.shallowColor.g).toBeCloseTo(0.502, 2);
  });

  it('mirrors the sky or a colour, and keeps a colour that was chosen', () => {
    const select = el.querySelector('select')!;
    const pick = (value: string) => {
      select.value = value;
      select.dispatchEvent(new Event('change'));
    };
    const color = () => [water.reflectionColor.r, water.reflectionColor.b].map((v) => Number(v.toFixed(2)));
    expect(select.value).toBe('scene');
    pick('color');
    expect(water.reflectionSource).toBe('color');
    expect(color()).toEqual([0.66, 0.92]);
    pick('sky');
    expect(color()).toEqual([1, 1]);
    water.reflectionColor.set(1, 0, 0, 1);
    pick('color');
    expect(color()).toEqual([1, 0]);
  });

  it('a new water is a level sheet, saved with its settings', () => {
    expect(entity.transform.localScale[0]).toBe(100);
    expect(water.toJsonObject()['foamDepth']).toBe(water.foamDepth);
  });
});
