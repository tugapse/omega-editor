import { defineInspector } from 'omega-game-engine';
import { FieldNames } from 'src/editor/inspectors/inspector-spec/field-names';
import { DEFAULT_SPACE, InspectedProperty, InspectorLayouts } from 'src/editor/inspectors/inspector-spec/inspector-layout';
import { InspectorTexts } from 'src/editor/inspectors/inspector-spec/inspector-texts';

enum Mode { Walk, Run }

class Mover {
  static readonly inspector = defineInspector<Mover>({
    description: 'Moves the player.',
    fields: {
      speed: { header: 'Movement', range: { min: 0, max: 20 }, unit: 'm/s', tooltip: 'On flat ground' },
      mode: { enum: Mode as unknown as Record<string, number> },
      jumps: { readOnly: true, space: true },
      lastGround: { hidden: true },
      mass: { min: 0, max: 9, unit: 'kg', label: 'Weight' },
      first: { order: 0, description: 'Comes first.' },
    },
  });
  speed = 4;
  mode = Mode.Walk;
  jumps = 0;
  lastGround = 0;
  mass = 1;
  first = '';
  plainValue = true;
}

class FastMover extends Mover {
  static override readonly inspector = defineInspector<FastMover>({ fields: { speed: { range: { min: 0, max: 40, step: 0.5 } } } });
}

const properties = (target: object): InspectedProperty[] =>
  Object.entries(target).map(([key, value]) => ({ key, type: typeof value, value, property: {} }));

describe('InspectorLayouts', () => {
  it('orders, hides and labels the fields', () => {
    const mover = new Mover();
    const layout = InspectorLayouts.of(mover, properties(mover));
    expect(layout.description).toBe('Moves the player.');
    expect(layout.rows.map((r) => r.item.key)).toEqual(['first', 'speed', 'mode', 'jumps', 'mass', 'plainValue']);
    expect(layout.rows.map((r) => r.label)).toEqual(['First', 'Speed', 'Mode', 'Jumps', 'Weight (kg)', 'Plain Value']);
  });

  it('turns a range into a slider and an enum into a list', () => {
    const mover = new Mover();
    const rows = InspectorLayouts.of(mover, properties(mover)).rows;
    const speed = rows.find((r) => r.item.key === 'speed')!;
    expect(speed.header).toBe('Movement');
    expect(speed.tooltip).toBe('On flat ground');
    expect(speed.slider).toEqual(jasmine.objectContaining({ kind: 'number', at: 'speed', min: 0, max: 20, step: 0.1, unit: 'm/s', label: 'Speed' }));
    const mode = rows.find((r) => r.item.key === 'mode')!;
    expect(mode.item.type).toBe('enum');
    expect(mode.item.property).toEqual([{ key: 'Walk', value: 0 }, { key: 'Run', value: 1 }]);
  });

  it('carries read-only, space, description and limits', () => {
    const mover = new Mover();
    const rows = InspectorLayouts.of(mover, properties(mover)).rows;
    const jumps = rows.find((r) => r.item.key === 'jumps')!;
    expect([jumps.readOnly, jumps.space]).toEqual([true, DEFAULT_SPACE]);
    expect(rows[0].description).toBe('Comes first.');
    const mass = rows.find((r) => r.item.key === 'mass')!;
    expect([InspectorLayouts.clamp(mass, 12), InspectorLayouts.clamp(mass, -1), InspectorLayouts.clamp(mass, 'x')]).toEqual([9, 0, 'x']);
  });

  it('takes a subclass change over its parent', () => {
    const fast = new FastMover();
    const speed = InspectorLayouts.of(fast, properties(fast)).rows.find((r) => r.item.key === 'speed')!;
    expect(speed.slider).toEqual(jasmine.objectContaining({ max: 40, step: 0.5 }));
    expect(speed.header).toBe('Movement');
  });

  it('keeps every field of a class without a spec, in order', () => {
    const bare = { alpha: 1, betaGamma: 'x' };
    const layout = InspectorLayouts.of(bare, properties(bare));
    expect(layout.description).toBe('');
    expect(layout.rows.map((r) => [r.label, r.slider, r.readOnly])).toEqual([['Alpha', null, false], ['Beta Gamma', null, false]]);
  });

  it('reads a namespaced class texts from the catalog first', () => {
    class Lamp {
      static readonly inspector = defineInspector<Lamp>({ namespace: 'lamp', fields: { glowSize: { label: 'Glow', header: 'Light' } } });
      glowSize = 1;
    }
    const catalog: Record<string, string> = { 'engine.lamp.label.glow_size': 'Brilho', 'engine.lamp.title.header_light': 'Luz' };
    const row = InspectorLayouts.of(new Lamp(), properties(new Lamp()), (key) => catalog[key]).rows[0];
    expect([row.label, row.header]).toEqual(['Brilho', 'Luz']);
    const texts = new InspectorTexts('lamp', () => undefined);
    expect(texts.label('glowSize', { label: 'Glow' })).toBe('Glow');
  });
});

describe('FieldNames', () => {
  it('writes names for people and for keys', () => {
    expect(['maxSpeed', 'HPBar', 'fog_type', 'x'].map(FieldNames.title)).toEqual(['Max Speed', 'HP Bar', 'Fog Type', 'X']);
    expect(['maxSpeed', 'Render Settings', 'HPBar'].map(FieldNames.snake)).toEqual(['max_speed', 'render_settings', 'hp_bar']);
  });

  it('picks a slider step from the span', () => {
    expect([InspectorLayouts.step({ min: 0, max: 1 }), InspectorLayouts.step({ min: 0, max: 20 }), InspectorLayouts.step({ min: 0, max: 500 })]).toEqual([0.01, 0.1, 1]);
  });
});
