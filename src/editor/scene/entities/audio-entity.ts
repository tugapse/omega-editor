import { AudioEmitterBehaviour, SceneEntity } from 'omega-game-engine';
import { TextureRefs } from '@editor/assets/texture-refs';

/** Makes entities that play sounds. */
export class AudioEntities {
  /** Whether a project file is a sound. */
  static isAudioFile(file: { name: string; type?: string }): boolean {
    return file.type === 'audio' || /\.(wav|mp3|ogg|flac|m4a)$/i.test(file.name);
  }

  /** What scripts call a clip made from a file: its name without the extension. */
  static clipName(fileName: string): string {
    return fileName.replace(/\.[^.]+$/, '');
  }

  /**
   * An entity that plays sound.
   * @param name The entity's name.
   * @param file Its first sound, if any.
   */
  static createEmitter(name: string, file?: { id: string; name: string }): SceneEntity {
    const entity = SceneEntity.instanciate(name);
    const emitter = new AudioEmitterBehaviour();
    if (file) emitter.clips = [{ name: AudioEntities.clipName(file.name), uri: TextureRefs.uri(file.id) }];
    entity.addBehaviour(emitter);
    return entity;
  }
}

