import { Scene, Sound } from 'omega-game-engine';
import { applySoundSettings, startSceneAudio } from './scene-audio';
import { DEFAULT_SOUND_SETTINGS, readSoundSettings } from './sound-settings';

describe('sound settings', () => {
  afterEach(() => applySoundSettings(DEFAULT_SOUND_SETTINGS));

  it('keeps what is right and falls back on the rest', () => {
    expect(readSoundSettings(null)).toEqual(DEFAULT_SOUND_SETTINGS);
    expect(readSoundSettings({ master: 3, sfx: -1, music: 'loud', synth: 1.5, maxVoices: 12.4, other: 1 })).toEqual({
      master: 1, sfx: 0, music: 1, synth: 1.5, maxVoices: 12,
    });
    expect(readSoundSettings({ maxVoices: 0 }).maxVoices).toBe(1);
  });

  it('reach the game and its scenes', () => {
    const settings = readSoundSettings({ music: 0.3, maxVoices: 8 });
    applySoundSettings(settings);
    expect(Sound.getVolume('music')).toBe(0.3);
    expect(startSceneAudio(new Scene(), settings).maxVoices).toBe(8);
  });
});
