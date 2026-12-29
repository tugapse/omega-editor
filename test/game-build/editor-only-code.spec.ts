import { ScriptSourceMask } from 'src/code-editor/script-source-mask';
import { EditorOnlyCode } from 'src/game-build/editor-only-code';

describe('EditorOnlyCode', () => {
  const script = (members: string) => `export class Turret extends ScriptBehaviour {\n${members}\n}\n`;

  it('takes the gizmos out of a class, and keeps the rest on its lines', () => {
    const code = script(`  range = 8
  override onDrawGizmos(gizmos: GizmoHelper): void {
    if (this.range) { gizmos.drawLabel(this.at(), "}"); }
  }
  public override onDrawGizmosSelected({ color }: GizmoHelper) { super.onDrawGizmosSelected(); }
  override update(elapsed: number): void { this.range += elapsed; }`);
    const game = EditorOnlyCode.strip(code);
    expect(EditorOnlyCode.isIn(game)).toBeFalse();
    expect(game).not.toContain('drawLabel');
    expect(game).toContain('range = 8');
    const line = (text: string) => text.split('\n').findIndex((l) => l.includes('update('));
    expect(line(game)).toBe(line(code));
  });

  it('is not misled by braces in strings, comments, patterns and templates inside templates', () => {
    const game = EditorOnlyCode.strip(script(`  onDrawGizmos(gizmos: GizmoHelper): void {
    // }
    const a = '}', b = /[/}]/, c = list.map((x) => /}/.test(x));
    gizmos.drawLabel(p, \`{ \${this.on ? \`} \${this.name}\` : "}"} }\`);
  }
  update(): void { keep(); }`));
    expect(game.replace(/\s+/g, ' ')).toBe('export class Turret extends ScriptBehaviour { ; update(): void { keep(); } } ');
  });

  it('leaves what is not a method of a class, and tells that it is there', () => {
    for (const code of [
      script('  onDrawGizmos = (gizmos: GizmoHelper) => { gizmos.drawLine(a, b); };'),
      'const drawer = { onDrawGizmos(gizmos) { gizmos.drawLine(a, b); }, other: 1 };',
      'if (on) { turret.onDrawGizmos(gizmos); }',
    ]) {
      expect(EditorOnlyCode.strip(code)).toBe(code);
      expect(EditorOnlyCode.isIn(code)).toBeTrue();
    }
    const plain = script('  update(): void {}');
    expect(EditorOnlyCode.strip(plain)).toBe(plain);
  });

  it('works on more than one class of a file', () => {
    const game = EditorOnlyCode.strip(script('  onDrawGizmos(g: GizmoHelper): void { a(); }') + script('  onDrawGizmosSelected(g: GizmoHelper): void { b(); }'));
    expect([EditorOnlyCode.isIn(game), game.match(/class Turret/g)!.length]).toEqual([false, 2]);
  });
});

describe('ScriptSourceMask', () => {
  it('blanks a template with others inside it, as one', () => {
    const source = 'a(`x${b(`{${c}`)}y`) + d';
    expect(ScriptSourceMask.of(source)).toBe('a(' + ' '.repeat(source.length - 7) + ') + d');
  });
});
