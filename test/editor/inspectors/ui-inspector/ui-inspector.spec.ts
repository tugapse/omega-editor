import { TestBed } from '@angular/core/testing';
import { EntityBehaviour, SceneEntity, TextBehaviour, UiAppear, UiBehaviour, UiCanvas, UiFactory, UiKind, UiRect } from 'omega-game-engine';
import { UI_KINDS } from '@editor/ui/entities/ui-kinds';
import { testProviders } from '../../../testing/test-providers';
import { RectAxis } from 'src/editor/inspectors/ui-inspector/ui-anchors/rect-axis';
import { UI_SECTIONS } from 'src/editor/inspectors/ui-inspector/ui-fields';
import { UiInspector } from 'src/editor/inspectors/ui-inspector/ui-inspector';

describe('UiInspector', () => {
  const gl = document.createElement('canvas').getContext('webgl2')!;
  const show = (behaviour: EntityBehaviour): HTMLElement => {
    if (!behaviour.parent) SceneEntity.instanciate('Test').addBehaviour(behaviour);
    const fixture = TestBed.createComponent(UiInspector);
    fixture.componentRef.setInput('behaviour', behaviour);
    fixture.detectChanges();
    return fixture.nativeElement;
  };
  const type = (input: Element, value: string, event = 'change') => {
    (input as HTMLInputElement).value = value;
    input.dispatchEvent(new Event(event));
  };

  beforeEach(() => TestBed.configureTestingModule({ imports: [UiInspector], providers: testProviders }));

  it('has every setting of every kind of element, with texts from the catalog', () => {
    const behaviours: EntityBehaviour[] = UI_KINDS.map((k) => k.kind as UiKind).flatMap((k) => UiFactory.element(k, k)).flatMap((e) => e.behaviours);
    behaviours.push(new UiAppear(), new UiCanvas(gl), new TextBehaviour(gl));
    for (const b of behaviours) {
      expect(UiInspector.shows(b)).withContext(b.className).toBeTrue();
      const keys = UI_SECTIONS[b.className].flatMap((s) => s.fields).map((f) => f.key);
      for (const key of keys) expect(key in b).withContext(`${b.className}.${key}`).toBeTrue();
      if (b instanceof UiBehaviour && !(b instanceof UiRect)) expect([...b.savedFields].sort()).withContext(b.className).toEqual([...new Set(keys)].sort());
      const el = show(b), text = el.textContent + [...el.querySelectorAll('[title]')].map((e) => e.getAttribute('title')).join(' ');
      expect(text).withContext(b.className).not.toMatch(/\b(label|title|info|option|part|anchor)\.[a-z]/);
    }
  });

  it('changes numbers, colours and choices, and keeps what is not a number out', () => {
    const [e] = UiFactory.element('panel', 'P'), panel = e.behaviours.find((b) => b.className === 'UiPanel') as any, el = show(panel);
    const alpha = panel.color.a, radius = el.querySelector('input[type=number]')!;
    type(radius, '20');
    type(radius, '');
    type(el.querySelector('input[type=color]')!, '#ff0000', 'input');
    type(el.querySelector('select')!, 'vertical');
    expect([panel.radius, panel.color.r, panel.color.g, panel.gradient]).toEqual([20, 1, 0, 'vertical']);
    expect(panel.color.a).toBe(alpha);
  });

  it('shows the margins of a stretched element, and sets them', () => {
    const rect = new UiRect().anchorTo('stretch', { x: 10, y: 20 });
    rect.pivot = { x: 0.2, y: 0.9 };
    RectAxis.setMargins(rect, 'x', { start: 30, end: 5 });
    expect(RectAxis.margins(rect, 'x')).toEqual({ start: 30, end: 5 });
    expect(rect.boxIn(200, 100)).toEqual(jasmine.objectContaining({ x: 30, width: 165 }));
  });

  it('marks the anchor it has, and goes to another', () => {
    const [e] = UiFactory.element('panel', 'P'), rect = e.getBehaviour(UiRect)!, el = show(rect);
    expect(el.querySelectorAll('button.on').length).toBe(1);
    (el.querySelector('.grid button') as HTMLElement).click();
    expect([rect.anchorMin, rect.pivot]).toEqual([{ x: 0, y: 0 }, { x: 0, y: 0 }]);
  });
});
