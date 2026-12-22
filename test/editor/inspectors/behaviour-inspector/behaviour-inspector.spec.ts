import { ComponentFixture, TestBed } from '@angular/core/testing';
import { defineInspector, EntityBehaviour } from 'omega-game-engine';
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
