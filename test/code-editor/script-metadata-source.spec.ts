import { ScriptMetadata } from 'src/code-editor/script-metadata-literal';
import { ScriptMetadataSource } from 'src/code-editor/script-metadata-source';
import { ScriptTemplates } from 'src/code-editor/script-templates';

const PLAYER: ScriptMetadata = { name: 'Player', type: 'EntityBehaviour', path: 'Characters', description: 'Runs "fast" {and} jumps.' };

describe('ScriptMetadataSource', () => {
  it('reads the template of a new script', () => {
    expect(ScriptMetadataSource.read(ScriptTemplates.create('behaviour', 'Player'))).toEqual({
      kind: 'ready',
      className: 'Player',
      metadata: { name: 'Player', type: 'EntityBehaviour', path: 'Scripts', description: '' },
    });
  });

  it('changes only the block, and reads back what it wrote', () => {
    const source = ScriptTemplates.create('behaviour', 'Player');
    const first = ScriptMetadataSource.write(source, PLAYER)!;
    expect(ScriptMetadataSource.read(first)).toEqual({ kind: 'ready', className: 'Player', metadata: PLAYER });
    const back = ScriptMetadataSource.write(first, { name: 'Player', type: 'EntityBehaviour', path: 'Scripts', description: '' });
    expect(back).toBe(source);
  });

  it('reads quotes, escapes and braces inside texts', () => {
    const source = `export class A extends B { static metadata = { 'name': 'A\\'s', description: "a } b // c", path: \`X\` }; }`;
    expect(ScriptMetadataSource.read(source)).toEqual({
      kind: 'ready',
      className: 'A',
      metadata: { name: "A's", type: 'EntityBehaviour', path: 'X', description: 'a } b // c' },
    });
  });

  it('leaves to the code editor a block with expressions, comments or other keys', () => {
    for (const block of ['{ name: NAME }', '{ name: "A", /* why */ path: "X" }', '{ name: "A", other: "X" }', '{ name: `${x}` }', 'make()']) {
      const source = `export class A extends B { static metadata = ${block}; }`;
      expect(ScriptMetadataSource.has(source)).toBeTrue();
      expect(ScriptMetadataSource.read(source)).toEqual({ kind: 'code', className: 'A' });
      expect(ScriptMetadataSource.write(source, PLAYER)).toBeNull();
    }
  });

  it('adds the block and the imports to an old script', () => {
    const source = `import { EntityBehaviour } from "omega-game-engine";\n\nexport class Player extends EntityBehaviour {\n\n    speed = 5;\n}\n`;
    expect(ScriptMetadataSource.read(source).kind).toBe('missing');
    const written = ScriptMetadataSource.write(source, PLAYER)!;
    expect(written).toContain('import { ClassMetadata, ClassType, EntityBehaviour } from "omega-game-engine";');
    expect(written).toContain('EntityBehaviour {\n\n    static metadata: ClassMetadata = {\n        name: "Player",');
    expect(written).toContain('    };\n\n    speed = 5;');
    expect(ScriptMetadataSource.read(written)).toEqual({ kind: 'ready', className: 'Player', metadata: PLAYER });
    expect(ScriptMetadataSource.write(source, PLAYER, false)).toContain('static metadata = {');
  });

  it('ignores what only looks like metadata', () => {
    expect(ScriptMetadataSource.has('// static metadata = {}\nconst a = "static metadata = {";')).toBeFalse();
    expect(ScriptMetadataSource.read('export const a = 1;')).toEqual({ kind: 'none' });
    expect(ScriptMetadataSource.read('export class Layout { x = 1; }')).toEqual({ kind: 'none' });
  });

  it('is not misled by a quote in a regular expression', () => {
    const source = `const quote = /["']/;\n${ScriptTemplates.create('behaviour', 'Player')}`;
    expect(ScriptMetadataSource.read(source).kind).toBe('ready');
  });
});
