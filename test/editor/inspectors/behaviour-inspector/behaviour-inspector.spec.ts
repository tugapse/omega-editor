import { ComponentFixture, TestBed } from '@angular/core/testing';
import { defineInspector, EntityBehaviour, EntityRefs, SceneEntity } from 'omega-game-engine';
import { BehaviourInspector } from 'src/editor/inspectors/behaviour-inspector/behaviour-inspector';
import { testProviders } from '../../../testing/test-providers';

enum Gait { Walk, Run }

class Walker extends EntityBehaviour {
  static readonly inspector = defineInspector<Walker>({
    description: 'Walks around.',
    fields: {
      speed: { header: 'Movement', range: { min: 0, max: 10, step: 0.5 } },
      gait: { enum: Gait as unknown as Record<string, number> },
      steps: { readOnly: true },
      secret: { hidden: true },
    },
  });
  speed = 2;
  gait = Gait.Walk;
  steps = 3;
  secret = 7;
  stepLength = 1;
}

describe('BehaviourInspector with inspector attributes', () => {
  let fixture: ComponentFixture<BehaviourInspector>;
  let walker: Walker;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BehaviourInspector], providers: testProviders }).compileComponents();
    fixture = TestBed.createComponent(BehaviourInspector);
    walker = new Walker();
    fixture.componentRef.setInput('behaviour', walker);
    fixture.componentRef.setInput('label', 'Walker');
    fixture.detectChanges();
  });

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('shows the description, the section and the labels, and hides what is hidden', () => {
    expect(text()).toContain('Walks around.');
    expect((fixture.nativeElement as HTMLElement).querySelector('.spec-header')?.textContent).toContain('Movement');
    expect(text()).toContain('Step Length');
    expect(text()).not.toContain('Secret');
  });

  it('leaves out what every behaviour gets from its base classes', () => {
    expect(text()).not.toContain('Render Layer');
    expect(text()).not.toContain('Name');
    expect(BehaviourInspector.baseField(walker, 'renderLayer')).toBeTrue();
  });

  it('draws a range as a slider that sets the field', () => {
    const slider = (fixture.nativeElement as HTMLElement).querySelector('input[type="range"]') as HTMLInputElement;
    expect([slider.min, slider.max, slider.step]).toEqual(['0', '10', '0.5']);
    slider.value = '6';
    slider.dispatchEvent(new Event('input'));
    expect(walker.speed).toBe(6);
  });

  it('greys out a read-only field and lets nothing change it', () => {
    const row = (fixture.nativeElement as HTMLElement).querySelector('.spec-row.read-only');
    expect(row?.hasAttribute('inert')).toBeTrue();
    const component = fixture.componentInstance as any;
    const steps = component.layout.rows.find((r: any) => r.item.key === 'steps');
    component.onDefaultChanged(steps, 9);
    expect(walker.steps).toBe(3);
  });
});

class Spawner extends EntityBehaviour {
  static readonly inspector = defineInspector<Spawner>({
    fields: {
      enemy: { reference: { kind: 'prefab' } },
      target: { reference: { kind: 'entity' } },
    },
  });
  enemy = '';
  target: SceneEntity | null = null;
  count = 2;
  home: SceneEntity = new SceneEntity('Home');
}

describe('BehaviourInspector with references', () => {
  let fixture: ComponentFixture<BehaviourInspector>;
  let spawner: Spawner;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BehaviourInspector], providers: testProviders }).compileComponents();
    fixture = TestBed.createComponent(BehaviourInspector);
    spawner = new Spawner();
    fixture.componentRef.setInput('behaviour', spawner);
    fixture.componentRef.setInput('label', 'Spawner');
    fixture.detectChanges();
  });

  const rows = () => (fixture.componentInstance as any).layout.rows as any[];
  const row = (key: string) => rows().find((r) => r.item.key === key);

  it('shows a slot for each reference, empty ones too, in the declared order', () => {
    expect(rows().map((r) => [r.item.key, r.item.type])).toEqual([
      ['enemy', 'reference'],
      ['target', 'reference'],
      ['count', 'number'],
      ['home', 'reference'],
    ]);
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('editor-reference-slot').length).toBe(3);
  });

  it('sets the field to what was picked, and a cleared prefab to an empty address', () => {
    const component = fixture.componentInstance;
    const door = new SceneEntity('Door');
    component.onReferencePicked(row('target'), door);
    expect(spawner.target).toBe(door);
    component.onReferencePicked(row('enemy'), 'asset://car');
    expect(spawner.enemy).toBe('asset://car');
    component.onReferencePicked(row('enemy'), null);
    expect(spawner.enemy).toBe('');
  });

  it('forgets a reference that was not found once the field is given another', () => {
    EntityRefs.wait(spawner, 'target', 'gone');
    fixture.componentInstance.onReferencePicked(row('target'), null);
    expect(EntityRefs.waitingFor(spawner, 'target')).toBeUndefined();
  });
});
