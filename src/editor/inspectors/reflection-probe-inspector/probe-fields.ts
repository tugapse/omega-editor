import { ProbeUpdate } from 'omega-game-engine';
import { choice, number, SettingSection } from '../settings/setting-fields';

const SIZES = [64, 128, 256, 512].map((value) => ({ value, text: `${value}²` }));

/** What a reflection probe's inspector shows. Labels are catalog keys. */
export const PROBE_SECTIONS: readonly SettingSection[] = [
  {
    fields: [
      choice('update', 'updateMode', [[ProbeUpdate.Load, 'update_load'], [ProbeUpdate.Frames, 'update_frames'], [ProbeUpdate.Script, 'update_script']], { hint: 'info.update' }),
      number('every_frames', 'everyFrames', '', 1, 600, 1, { hint: 'info.every_frames', when: (probe) => probe.get('updateMode') === ProbeUpdate.Frames }),
      choice('size', 'resolution', () => SIZES, { hint: 'info.size' }),
      number('intensity', 'intensity', '×', 0, 4, 0.05, { hint: 'info.intensity' }),
      number('ambient', 'ambient', '%', 0, 1, 0.05, { hint: 'info.ambient' }),
      number('blend', 'blend', 'm', 0, 20, 0.1, { hint: 'info.blend' }),
      number('range', 'range', 'm', 1, 2000, 1, { hint: 'info.range' }),
    ],
  },
];
