import { EventEmitter } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Animator, AnimatorControllers, Scene, SceneEntity } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { testProviders } from '../../testing/test-providers';
import { AnimatorControllerWindow } from 'src/editor/animator-controller/controller-window/controller-window';
import { ControllerSession } from 'src/editor/animator-controller/controller-session';
import { ControllerEdits } from 'src/editor/animator-controller/controller-edits';

describe('AnimatorControllerWindow', () => {
  let editor: { scene: Scene; onSceneUpdated: EventEmitter<Scene> };
  let animator: Animator;

  beforeEach(() => {
    const scene = new Scene();
    const entity = new SceneEntity('Hero');
    animator = new Animator();
    entity.addBehaviour(animator);
    (scene.objects as SceneEntity[]).push(entity);
    animator.useController(ControllerEdits.addParameter(AnimatorControllers.fromClips(['Walk', 'Idle']), 'float', 'speed'));
    editor = { scene, onSceneUpdated: new EventEmitter<Scene>() };
    TestBed.configureTestingModule({ imports: [AnimatorControllerWindow], providers: [...testProviders, { provide: EditorService, useValue: editor }] });
  });

  function open() {
    const fixture = TestBed.createComponent(AnimatorControllerWindow);
    fixture.componentRef.setInput('animatorId', animator.uuid);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement, session: fixture.debugElement.injector.get(ControllerSession) };
  }

  it('draws the states and "any state", and its texts come from the catalog', () => {
    const { el } = open();
    expect([...el.querySelectorAll('.state text')].map((t) => t.textContent)).toEqual(['Any state', 'Walk', 'Idle']);
    expect(el.querySelector('.state.default text')?.textContent).toBe('Idle');
    expect(el.innerHTML).not.toMatch(/(label|title|info|option|button)\.[a-z]/);
  });

  it('edits the selected state on the Animator, and tells the scene', () => {
    const { fixture, el, session } = open();
    let told = 0;
    editor.onSceneUpdated.subscribe(() => told++);
    session.selection.set({ kind: 'state', name: 'Walk' });
    fixture.detectChanges();
    const name = el.querySelector<HTMLInputElement>('editor-controller-state input[type=text]')!;
    name.value = 'Stroll';
    name.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(animator.controller!.states.map((s) => s.name)).toEqual(['Stroll', 'Idle']);
    expect(session.selection()).toEqual({ kind: 'state', name: 'Stroll' });
    expect(told).toBeGreaterThan(0);
  });

  it('adds a transition from the state panel and shows its conditions', () => {
    const { fixture, el, session } = open();
    session.selection.set({ kind: 'state', name: 'Idle' });
    fixture.detectChanges();
    const to = el.querySelectorAll<HTMLSelectElement>('editor-controller-state select')[1];
    to.value = 'Walk';
    to.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(animator.controller!.transitions).toEqual([jasmine.objectContaining({ from: 'Idle', to: 'Walk' })]);
    expect(el.querySelector('editor-controller-transition .route')?.textContent).toContain('Idle → Walk');
    expect(el.querySelectorAll('editor-controller-transition .condition').length).toBe(1);
    expect(el.querySelectorAll('.arrow').length).toBe(1);
  });

  it('finds its Animator again when the scene is reloaded, and shows the game\'s state while it runs', () => {
    const { fixture, el, session } = open();
    const scene = new Scene();
    const copy = new Animator();
    copy.fromJson(animator.toJsonObject());
    const entity = new SceneEntity('Hero');
    entity.addBehaviour(copy);
    (scene.objects as SceneEntity[]).push(entity);
    expect(copy.uuid).toBe(animator.uuid);
    editor.scene = scene;
    editor.onSceneUpdated.emit(scene);
    expect(session.animator()).toBe(copy);

    scene.isRunning = true;
    copy.set('speed', 2);
    session.setLive('speed', 3);
    fixture.detectChanges();
    expect(session.live()?.values['speed']).toBe(3);
    expect(el.querySelector<HTMLInputElement>('editor-controller-parameters input[type=number]')!.valueAsNumber).toBe(3);
  });
});
