import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnimationClip, Animator, ResourceManager } from 'omega-game-engine';
import { AnimatorClips } from 'src/editor/inspectors/animator-clips/animator-clips';
import { ClipNames } from 'src/editor/inspectors/animator-clips/clip-names';
import { testProviders } from '../../../testing/test-providers';

describe('ClipNames', () => {
  it('names a single clip after its file, several after the file and the clip', () => {
    expect(ClipNames.forFile('Anims/Run.dae', ['Animation'], [])).toEqual(['Run']);
    expect(ClipNames.forFile('Hero.fbx', ['Idle', 'Jump'], [])).toEqual(['Hero: Idle', 'Hero: Jump']);
  });

  it('numbers a name that is taken', () => {
    expect(ClipNames.forFile('Run.fbx', ['mixamo.com'], ['Run', 'Run 2'])).toEqual(['Run 3']);
    expect(ClipNames.unique('Walk', new Set())).toBe('Walk');
  });
});

describe('AnimatorClips', () => {
  let fixture: ComponentFixture<AnimatorClips>;
  let animator: Animator;
  const clip = new AnimationClip('Animation', []);

  beforeEach(async () => {
    spyOn(ResourceManager.prototype, 'getModel').and.resolveTo({ clips: [clip] } as any);
    await TestBed.configureTestingModule({ imports: [AnimatorClips], providers: testProviders }).compileComponents();
    fixture = TestBed.createComponent(AnimatorClips);
    animator = new Animator();
    animator.clipUris = ['asset://hero#anim/0'];
    fixture.componentRef.setInput('behaviour', animator);
    fixture.detectChanges();
    spyOn(animator, 'reloadClips').and.resolveTo();
  });

  it('adds the clips of a dropped file, named after it, and takes one out', async () => {
    await fixture.componentInstance.addFile({ uri: 'asset://run', name: 'Run.dae' });
    expect(animator.clipUris).toEqual(['asset://hero#anim/0', 'asset://run#anim/0']);
    expect(animator.clipNames).toEqual(['', 'Run']);
    expect(animator.reloadClips).toHaveBeenCalled();
    fixture.componentInstance.remove(0);
    expect(animator.clipUris).toEqual(['asset://run#anim/0']);
    expect(animator.clipNames).toEqual(['Run']);
  });

  it('renames a clip, keeping the clip played first on it', async () => {
    await fixture.whenStable();
    animator.defaultClip = 'Animation';
    fixture.componentInstance.rename(0, { target: { value: 'Idle' } } as unknown as Event);
    expect(animator.clipNames).toEqual(['Idle']);
    expect(animator.defaultClip).toBe('Idle');
  });
});
