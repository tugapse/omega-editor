import { Camera, SceneEntity } from 'omega-game-engine';
import { GameView } from '@editor/viewport/camera/game-view';
import { SettingsTarget } from '../settings/settings-target';

/** The settings of an entity itself: a camera's, a light's or the scene's. */
export class EntityTarget extends SettingsTarget {
  constructor(readonly entity: SceneEntity, private readonly _changed: () => void = () => {}) {
    super(() => entity);
  }

  override set(at: string, value: number | boolean | string): void {
    super.set(at, value);
    const { entity } = this;
    // One main camera per scene: marking this one unmarks the others.
    if (at === 'isMain' && value === true && entity instanceof Camera && entity.scene) GameView.makeMainCamera(entity.scene.objects, entity);
    // The bright part of a cone is inside the whole of it.
    if (at === 'coneAngles.inner' && Number(this.get('coneAngles.outer')) < Number(value)) super.set('coneAngles.outer', value);
    if (at === 'coneAngles.outer' && Number(this.get('coneAngles.inner')) > Number(value)) super.set('coneAngles.inner', value);
  }

  override apply(): void {
    this._changed();
  }
}
