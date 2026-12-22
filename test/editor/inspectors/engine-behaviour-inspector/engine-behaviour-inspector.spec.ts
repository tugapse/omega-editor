import { TestBed } from '@angular/core/testing';
import { Animator, CameraFlyBehaviour, EntityBehaviour, RotateBehaviour, SceneEntity } from 'omega-game-engine';
import { testProviders } from '../../../testing/test-providers';
import { EngineBehaviourInspector } from 'src/editor/inspectors/engine-behaviour-inspector/engine-behaviour-inspector';

describe('EngineBehaviourInspector', () => {
  let el: HTMLElement;
  beforeEach(() => TestBed.configureTestingModule({ imports: [EngineBehaviourInspector], providers: testProviders }));

  const open = (behaviour: EntityBehaviour) => {
    new SceneEntity('Entity').addBehaviour(behaviour);
    const fixture = TestBed.createComponent(EngineBehaviourInspector);
    fixture.componentRef.setInput('behaviour', behaviour);
    fixture.detectChanges();
    el = fixture.nativeElement;
  };

  for (const make of [() => new RotateBehaviour(), () => new CameraFlyBehaviour(), () => new Animator()])
    it(`${make().className}: labels come from the catalog`, () => {
      open(make());
      expect(el.querySelectorAll('.row').length).toBeGreaterThan(1);
      expect(el.innerHTML).not.toMatch(/(label|title|info|option)\.[a-z]/);
    });

  it('sets one axis', () => {
    const rotate = new RotateBehaviour();
    open(rotate);
    const x = el.querySelector<HTMLInputElement>('.parts input')!;
    x.value = '2';
    x.dispatchEvent(new Event('change'));
    expect([rotate.rotationAngle.x, rotate.rotationAngle.y]).toEqual([2, 1]);
  });

  it('an animation plays in the editor on its own, leaving the entity\'s scripts off there', () => {
    const animator = new Animator();
    open(animator);
    const boxes = el.querySelectorAll<HTMLInputElement>('editor-setting-row input[type=checkbox]');
    boxes[boxes.length - 1].click();
    expect([animator.playInEditor, animator.updatesInEditor, animator.parent.updateInEditor]).toEqual([true, true, false]);
  });

  it('leaves a script that extends one to the general inspector', () => {
    class Fly extends CameraFlyBehaviour { fuel = 1; }
    expect(EngineBehaviourInspector.shows(new CameraFlyBehaviour())).toBeTrue();
    expect(EngineBehaviourInspector.shows(new Fly())).toBeFalse();
  });
});
