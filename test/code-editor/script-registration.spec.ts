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

  it("imports a package's scripts first, so the project's own win over one of the same name", () => {
    const code = ScriptRegistration.module(new Map([['Player.ts', player], ['/Packages/Hero/Player.ts', player]]));
    expect(code).toContain('import * as script0 from "../Packages/Hero/Player.ts";');
    expect(code).toContain('import * as script1 from "./Player.ts";');
  });

  it('uses the plain engine when there is no main.ts', () => {
    const code = ScriptRegistration.module(new Map([['Player.ts', player]]));
    expect(code).not.toContain('main.ts');
    expect(code).toContain('Game: engine.Engine');
  });

  it('gives the WebGL context to every script that draws, texts and interfaces included', () => {
    const code = ScriptRegistration.module(new Map([['main.ts', game]]));
    expect(code).toContain('type.prototype instanceof DrawableBehaviour');
  });

  it('tells which scripts of Packages/ were compiled', () => {
    const paths = ['/Packages/Herói 1/Player.ts', '/Packages/Hero/legs.ts'];
    const code = ScriptRegistration.module(new Map([[paths[0], player], ['main.ts', game]]));
    expect(ScriptRegistration.hasPackages(code, [paths[0]])).toBeTrue();
    expect(ScriptRegistration.hasPackages(code, paths)).toBeFalse();
  });

  it('adds the entry without touching the scripts given', () => {
    const files = new Map([['main.ts', game]]);
    expect([...ScriptRegistration.withEntry(files).keys()]).toEqual(['main.ts', REGISTRATION_SCRIPT]);
    expect(files.size).toBe(1);
  });
});
