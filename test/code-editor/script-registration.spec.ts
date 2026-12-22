import { REGISTRATION_SCRIPT, ScriptRegistration } from 'src/code-editor/script-registration';
import { ScriptTemplates } from 'src/code-editor/script-templates';

describe('ScriptRegistration', () => {
  const game = ScriptTemplates.create('game', 'Game');
  const player = ScriptTemplates.create('behaviour', 'Player');

  it('imports main.ts and the scripts with metadata, and only those', () => {
    const code = ScriptRegistration.module(new Map([['main.ts', game], ['a/Player.ts', player], ['layout.ts', 'export const a = 1;']]));
    expect(code).toContain('import * as main from "./main.ts";');
    expect(code).toContain('import * as script0 from "./a/Player.ts";');
    expect(code).not.toContain('layout.ts');
  });

  it('uses the plain engine when there is no main.ts', () => {
    const code = ScriptRegistration.module(new Map([['Player.ts', player]]));
    expect(code).not.toContain('main.ts');
    expect(code).toContain('Game: engine.Engine');
  });

  it('adds the entry without touching the scripts given', () => {
    const files = new Map([['main.ts', game]]);
    expect([...ScriptRegistration.withEntry(files).keys()]).toEqual(['main.ts', REGISTRATION_SCRIPT]);
    expect(files.size).toBe(1);
  });
});
