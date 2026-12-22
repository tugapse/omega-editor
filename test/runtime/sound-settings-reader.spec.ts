import { Scene, Sound } from 'omega-game-engine';
import { DEFAULT_SOUND_SETTINGS, SoundSettingsReader } from 'src/runtime/sound-settings-reader';
import { GameSound } from 'src/runtime/game-sound';

describe('sound settings', () => {
  afterEach(() => GameSound.apply(DEFAULT_SOUND_SETTINGS));

  it('keeps what is right and falls back on the rest', () => {
    expect(SoundSettingsReader.read(null)).toEqual(DEFAULT_SOUND_SETTINGS);
    expect(SoundSettingsReader.read({ master: 3, sfx: -1, music: 'loud', synth: 1.5, maxVoices: 12.4, other: 1 })).toEqual({
      master: 1, sfx: 0, music: 1, synth: 1.5, maxVoices: 12,
    });
    expect(SoundSettingsReader.read({ maxVoices: 0 }).maxVoices).toBe(1);
  });

  it('reach the game and its scenes', () => {
    const settings = SoundSettingsReader.read({ music: 0.3, maxVoices: 8 });
    GameSound.apply(settings);
    expect(Sound.getVolume('music')).toBe(0.3);
    expect(GameSound.start(new Scene(), settings).maxVoices).toBe(8);
  });
});
