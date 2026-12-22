import { MixerVoices } from 'src/editor/audio/sound-mixer/mixer-voices';

/**
 * @description Tests the functionality of the mixer-voice-engine by verifying
 * envelope timing calculations for various note types.
 */
describe('mixer-voice-engine', () => {
  /**
   * @description Computes non-overlapping attack/sustain/release bounds for normal notes.
   * @test
   */
  it('computes non-overlapping attack/sustain/release bounds for normal notes', () => {
    const env = MixerVoices.envelopeTiming(1.0, 0.5, false);
    expect(env.attackEnd).toBeGreaterThan(1.0);
    expect(env.sustainEnd).toBeGreaterThanOrEqual(env.attackEnd);
    expect(env.noteEnd).toBeCloseTo(1.5, 4);
    expect(env.stopTime).toBeGreaterThan(env.noteEnd);
  });

  /**
   * @description Verifies that envelope inversion is prevented for ultra-short arpeggio notes.
   * @test
   */
  it('prevents envelope inversion for ultra-short arpeggio notes', () => {
    const env = MixerVoices.envelopeTiming(2.0, 0.02, false);
    expect(env.attackEnd).toBeGreaterThan(2.0);
    expect(env.sustainEnd).toBeGreaterThanOrEqual(env.attackEnd);
    expect(env.noteEnd).toBeGreaterThan(env.sustainEnd);
    expect(env.stopTime).toBeGreaterThan(env.noteEnd);
  });

  /**
   * @description Checks that percussion noise hits utilize a faster attack envelope than standard synth notes.
   * @test
   */
  it('uses faster attack for percussion noise hits', () => {
    const noiseEnv = MixerVoices.envelopeTiming(0, 0.15, true);
    const synthEnv = MixerVoices.envelopeTiming(0, 0.15, false);
    expect(noiseEnv.attackEnd).toBeLessThan(synthEnv.attackEnd);
  });
});