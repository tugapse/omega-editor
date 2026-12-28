import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { RotateBehaviour, SceneEntity } from 'omega-game-engine';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { testProviders } from '../../../testing/test-providers';
import { BehaviourPanel } from 'src/editor/inspectors/behaviour-panel/behaviour-panel';

describe('BehaviourPanel', () => {
  for (const answer of [true, false])
    it(`${answer ? 'removes' : 'keeps'} the behaviour when the answer is ${answer}`, () => {
      const confirm = jasmine.createSpy().and.returnValue(of(answer));
      TestBed.configureTestingModule({ imports: [BehaviourPanel], providers: [...testProviders, { provide: ConfirmationService, useValue: { confirm } }] });
      const entity = new SceneEntity('Entity'), behaviour = new RotateBehaviour();
      entity.addBehaviour(behaviour);
      const fixture = TestBed.createComponent(BehaviourPanel);
      fixture.componentRef.setInput('behaviour', behaviour);
      fixture.componentRef.setInput('heading', 'Rotation');
      fixture.detectChanges();
      fixture.nativeElement.querySelector('input[type=checkbox]').click();
      expect(behaviour.active).toBeFalse();
      fixture.nativeElement.querySelector('.header-content .icon').click();
      expect(confirm.calls.mostRecent().args[0].message).toContain('Rotation');
      expect(entity.behaviours.length).toBe(answer ? 0 : 1);
    });

  describe('left open or closed', () => {
    beforeEach(() => localStorage.removeItem('omega.inspectorFolds'));
    afterEach(() => localStorage.removeItem('omega.inspectorFolds'));

    const show = (behaviour: RotateBehaviour) => {
      const fixture = TestBed.createComponent(BehaviourPanel);
      fixture.componentRef.setInput('behaviour', behaviour);
      fixture.componentRef.setInput('heading', 'Rotation');
      fixture.detectChanges();
      return { fixture, el: fixture.nativeElement as HTMLElement, closed: () => !!fixture.nativeElement.querySelector('.container.collapsed') };
    };
    const configure = () => TestBed.configureTestingModule({ imports: [BehaviourPanel], providers: testProviders });

    it('is closed at first, and as it was left when shown again, each behaviour apart, and after the page is loaded again', () => {
      configure();
      const [one, other] = [new RotateBehaviour(), new RotateBehaviour()];
      const first = show(one);
      expect(first.closed()).toBeTrue();
      (first.el.querySelector('.chevron') as HTMLElement).click();
      first.fixture.detectChanges();
      expect(first.closed()).toBeFalse();
      expect([show(one).closed(), show(other).closed()]).toEqual([false, true]);
      TestBed.resetTestingModule();
      configure();
      expect([show(one).closed(), show(other).closed()]).toEqual([false, true]);
    });

    it('goes without what was kept when it cannot be read', () => {
      localStorage.setItem('omega.inspectorFolds', '{"broken"');
      configure();
      expect(show(new RotateBehaviour()).closed()).toBeTrue();
    });
  });
});
