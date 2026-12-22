import { AnimationClip, Animator, SceneEntity } from 'omega-game-engine';
import { AnimatorPreview } from 'src/editor/inspectors/animator-clips/animator-preview';
import { BehaviourTarget } from 'src/editor/inspectors/settings/behaviour-target';

describe('AnimatorPreview', () => {
  const rig = () => {
    const entity = new SceneEntity('Hero');
    const animator = new Animator();
    entity.addBehaviour(animator);
    animator.addClip(new AnimationClip('Run', []));
    animator.addClip(new AnimationClip('Walk', []));
    return { entity, animator };
  };

  it('plays a clip and lets it move in the editor, without running the entity\'s scripts', () => {
    const { entity, animator } = rig();
    AnimatorPreview.play(animator, 'Walk');
    expect(animator.currentClip?.name).toBe('Walk');
    expect(animator.playInEditor).toBeTrue();
    expect(animator.updatesInEditor).toBeTrue();
    expect(entity.updateInEditor).toBeFalse();
    new BehaviourTarget(animator).set('playInEditor', true);
    expect(entity.updateInEditor).toBeFalse();
  });

  it('plays the clip chosen to play first as soon as it is chosen', () => {
    const { animator } = rig();
    new BehaviourTarget(animator).set('defaultClip', 'Walk');
    expect(animator.currentClip?.name).toBe('Walk');
    new BehaviourTarget(animator).set('defaultClip', '');
    expect(animator.currentClip?.name).toBe('Run');
  });
});
