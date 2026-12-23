import { ScriptTemplates } from '../../src/code-editor/script-templates';

describe('ScriptTemplates', () => {
  it('starts a behaviour as a ScriptBehaviour with the game run, and no saving code', () => {
    const code = ScriptTemplates.create('behaviour', 'Player');
    expect(code).toContain('export class Player extends ScriptBehaviour {');
    expect(code).toContain('name: "Player",');
    expect(code).toContain('protected override onStart(): void {');
    expect(code).toContain('override update(elapsed: number): void {');
    expect(code).toContain('protected override onStop(): void {');
    expect(code).not.toContain('serializeAutomatically');
    expect(code).not.toContain('_className');
  });
});
