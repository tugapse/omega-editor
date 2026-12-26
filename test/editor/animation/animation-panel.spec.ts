import { EventEmitter, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { AnimationClipData, AnimationClipFile, Animator, Scene, SceneEntity, SkinnedMeshRendererBehaviour } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { BehaviourCreatorService } from '@editor/scene/entities/behaviour-creator.service';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { SceneTreeService } from '@editor/scene/tree/scene-tree.service';
import { AnimationFilesService } from 'src/editor/animation/animation-files.service';
import { AnimationSession } from 'src/editor/animation/animation-session.service';
import { ClipEdits } from 'src/editor/animation/model/clip-edits';
import { AnimationPanel } from 'src/editor/animation/panel/animation-panel';
import { testProviders } from '../../testing/test-providers';

const URI = 'asset://open', POSITION = { path: ['Leaf'], component: 'Transform', property: 'position' };

describe('AnimationPanel', () => {
  let door: SceneEntity, leaf: SceneEntity, animator: Animator, scene: Scene;
  let selected: SceneEntity[];
  let written: AnimationClipData[];
  let tree: SceneTreeService;
  let fixture: ComponentFixture<AnimationPanel>, session: AnimationSession, el: HTMLElement;

  beforeEach(async () => {
    scene = new Scene();
    door = new SceneEntity('Door');
    leaf = new SceneEntity('Leaf');
    leaf.transform.setParent(door.transform);
    animator = new Animator();
    door.addBehaviour(animator);
    animator.clipUris = [URI];
    animator.clipNames = ['Open'];
    spyOn(animator, 'reloadClips').and.resolveTo();
    (scene.objects as SceneEntity[]).push(door, leaf);
    selected = [leaf];
    written = [];
    const clip = ClipEdits.setKey(AnimationClipFile.empty('Open'), POSITION, 0, [1, 0, 0]);
    const editor = { scene, gl: null, onSceneUpdated: new EventEmitter(), onSceneLoaded: new EventEmitter(), inspectAgain: new EventEmitter(), viewport2D: signal(false), gizmoMode: new BehaviorSubject('translate') };
    TestBed.configureTestingModule({
      imports: [AnimationPanel],
      providers: [
        ...testProviders,
        { provide: EditorService, useValue: editor },
        { provide: BehaviourCreatorService, useValue: { kinds: () => [], add: () => undefined } },
        { provide: SceneTreeMenuService, useValue: { selectedEntities: () => selected, primaryEntity: () => selected[0] ?? null } },
        { provide: AnimationFilesService, useValue: { project: () => 'p', read: async () => clip, write: async (_: string, c: AnimationClipData) => void written.push(c) } },
      ],
    });
    tree = TestBed.inject(SceneTreeService);
    session = TestBed.inject(AnimationSession);
    fixture = TestBed.createComponent(AnimationPanel);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());

  const press = (key: string, more: KeyboardEventInit = {}) => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more }));
    fixture.detectChanges();
  };

  it('opens the clip of the Animator over the selected entity, its texts from the catalog', () => {
    expect(session.root()).toBe(door);
    expect(el.querySelector('.row .label')?.textContent).toBe('Position');
    expect(el.querySelector('.row small')?.textContent).toBe('Leaf');
    expect(el.querySelectorAll('.row:not(.all) .key').length).toBe(1);
    expect(el.innerHTML).not.toMatch(/(label|title|info|option|button|status)\.[a-z]/);
  });

  it('records what is moved by hand, writes the file, and leaves the scene as it was', async () => {
    session.setRecording(true);
    session.seek(0.5);
    leaf.transform.setLocalPosition(4, 0, 0);
    leaf.transform.setLocalScale(2, 2, 2);
    session.seek(1);
    fixture.detectChanges();
    const track = (property: string) => session.clip()!.tracks.find((t) => t.property === property)!;
    expect(track('position').keys.map((k) => [k.time, k.value])).toEqual([[0, [1, 0, 0]], [0.5, [4, 0, 0]]]);
    // New to the clip: it starts from the value it had.
    expect(track('scale').keys.map((k) => [k.time, k.value])).toEqual([[0, [1, 1, 1]], [0.5, [2, 2, 2]]]);
    expect(el.querySelectorAll('.row:not(.all) .key').length).toBe(4);
    session.stopPreview();
    expect(leaf.transform.localPosition[0]).toBe(0);
    expect(leaf.transform.localScale[0]).toBe(1);
    await session.flush();
    expect(written.at(-1)).toBe(session.clip()!);
    expect(animator.reloadClips).toHaveBeenCalled();
  });

  it('works with the keyboard: a key on every property, delete, undo', () => {
    session.seek(0.5);
    press('k');
    expect(el.querySelectorAll('.row:not(.all) .key').length).toBe(2);
    session.selection.set([{ track: ClipEdits.keyOf(POSITION), time: 0.5 }]);
    press('Delete');
    expect(el.querySelectorAll('.row:not(.all) .key').length).toBe(1);
    press('z', { ctrlKey: true });
    expect(el.querySelectorAll('.row:not(.all) .key').length).toBe(2);
    press('ArrowRight', { shiftKey: true });
    expect(session.time()).toBe(0.5);
  });

  it('has the browser move the line while it plays, and leaves it where it stopped', () => {
    const line = el.querySelector<HTMLElement>('editor-playhead-line')!;
    const x = () => new DOMMatrix(getComputedStyle(line).transform).m41;
    session.seek(0);
    fixture.detectChanges();
    const start = x();
    session.togglePlay();
    fixture.detectChanges();
    const [run] = line.getAnimations();
    expect(run.effect!.getTiming().duration).toBe(session.clip()!.duration * 1000);
    // Too far from the clip, it is put right.
    session.playhead.advance(0.4, performance.now() + 1000);
    fixture.detectChanges();
    expect(Number(run.currentTime)).toBeCloseTo(400, -2);
    session.pause();
    fixture.detectChanges();
    expect(line.getAnimations().length).toBe(0);
    session.seek(0.5);
    fixture.detectChanges();
    expect(x()).toBeGreaterThan(start);
  });

  it('puts a key where the clip is, not where the texts still are', () => {
    session.playhead.advance(0.1, 1000);
    session.playhead.advance(0.2, 1016);
    expect(session.time()).toBe(0.1);
    session.addKeys();
    expect(session.clip()!.tracks[0].keys.at(-1)!.time).toBeCloseTo(0.2, 3);
  });

  it('drags the selected keys along the ruler as one step', () => {
    const key = el.querySelector<HTMLElement>('.key')!, x = 100;
    key.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, bubbles: true, pointerId: 1 }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: x + 20, pointerId: 1 }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: x + 60, pointerId: 1 }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: x + 60, pointerId: 1 }));
    expect(session.clip()!.tracks[0].keys[0].time).toBeGreaterThan(0);
    session.undo();
    expect(session.clip()!.tracks[0].keys[0].time).toBe(0);
  });

  it('follows the selection to another entity, which has no clip yet', () => {
    const lamp = new SceneEntity('Lamp');
    (scene.objects as SceneEntity[]).push(lamp);
    session.togglePreview();
    selected = [lamp];
    tree.onEntitySelected.emit(lamp);
    fixture.detectChanges();
    expect(leaf.transform.localPosition[0]).toBe(0);
    expect(el.querySelector('.empty')?.textContent).toContain('Lamp');
  });

  it('poses the bones: every one gets a key, and turns by the shortest way', () => {
    expect(el.querySelector('editor-pose-bar')).toBeNull();
    const bone = new SceneEntity('Bone'), tip = new SceneEntity('Tip'), skin = new SkinnedMeshRendererBehaviour(null as unknown as WebGL2RenderingContext);
    bone.transform.setParent(door.transform);
    tip.transform.setParent(bone.transform);
    skin.boneIds = [bone.uuid, tip.uuid];
    leaf.addBehaviour(skin);
    (scene.objects as SceneEntity[]).push(bone, tip);
    TestBed.inject(EditorService).onSceneUpdated.emit(scene);
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('editor-pose-bar .pose')!.click();
    expect(session.recording()).toBeTrue();
    session.seek(0.5);
    // Turned by the gizmo, although what is selected is another entity.
    bone.transform.setLocalRotation(0, 0, 40);
    session.pose(() => tip.transform.setLocalRotation(20, 0, 0));
    const of = (path: string[], property: string) => ClipEdits.track(session.clip()!, ClipEdits.keyOf({ path, component: 'Transform', property }));
    expect(of(['Bone'], 'rotation')).toEqual(jasmine.objectContaining({ turn: 'shortest' }));
    expect(of(['Bone'], 'rotation')!.keys.map((k) => [k.time, k.value])).toEqual([[0, [0, 0, 0]], [0.5, [0, 0, 40]]]);
    expect(of(['Bone', 'Tip'], 'rotation')!.keys.at(-1)!.value).toEqual([20, 0, 0]);
    expect(of(['Bone'], 'position')!.keys.length).toBe(1);
    expect(of(['Bone', 'Tip'], 'position')).toBeUndefined();
    // The scene's own pose comes back.
    session.setPosing(false);
    session.stopPreview();
    expect([...bone.transform.localRotation, ...tip.transform.localRotation]).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it('selects and moves all the keys of a time together', () => {
    session.addKey({ path: ['Leaf'], component: 'Transform', property: 'scale' }, 0);
    fixture.detectChanges();
    const key = el.querySelector<HTMLElement>('.row.all .key')!;
    key.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    window.dispatchEvent(new PointerEvent('pointerup'));
    expect(session.selection().length).toBe(2);
    session.dragSelected(0.25);
    session.endDrag();
    expect(ClipEdits.keyTimes(session.clip()!)).toEqual([0.25]);
  });
});
