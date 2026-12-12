import { computeEnvelopeTiming } from './mixer-voice-engine';

describe('mixer-voice-engine', () => {
  it('computes non-overlapping attack/sustain/release bounds for normal notes', () => {
    const env = computeEnvelopeTiming(1.0, 0.5, false);
    expect(env.attackEnd).toBeGreaterThan(1.0);
    expect(env.sustainEnd).toBeGreaterThanOrEqual(env.attackEnd);
    expect(env.noteEnd).toBeCloseTo(1.5, 4);
    expect(env.stopTime).toBeGreaterThan(env.noteEnd);
  });

  it('prevents envelope inversion for ultra-short arpeggio notes', () => {
    const env = computeEnvelopeTiming(2.0, 0.02, false);
    expect(env.attackEnd).toBeGreaterThan(2.0);
    expect(env.sustainEnd).toBeGreaterThanOrEqual(env.attackEnd);
    expect(env.noteEnd).toBeGreaterThan(env.sustainEnd);
    expect(env.stopTime).toBeGreaterThan(env.noteEnd);
  });

  it('uses faster attack for percussion noise hits', () => {
    const noiseEnv = computeEnvelopeTiming(0, 0.15, true);
    const synthEnv = computeEnvelopeTiming(0, 0.15, false);
    expect(noiseEnv.attackEnd).toBeLessThan(synthEnv.attackEnd);
  });
});
