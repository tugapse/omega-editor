import { engineImportEdit, INSPECTOR_ATTRIBUTE_SNIPPETS } from 'src/code-editor/inspector-attribute-snippets';
import * as engine from 'omega-game-engine';
import type { FieldSpec } from 'omega-game-engine';

/** The attributes that write each part of a field's spec: a part new in the engine does not compile here until it has one. */
const WRITTEN_BY: Record<keyof FieldSpec, string[]> = {
  header: ['header'], space: ['space'], label: ['label'], tooltip: ['tooltip'], description: ['description'], hidden: ['hidden'],
  readOnly: ['readOnly'], range: ['range'], min: ['min'], max: ['max'], unit: ['unit'], enum: ['enumOf'], order: ['order'],
  reference: ['entity', 'prefab'],
};

describe('inspector attribute snippets', () => {
  it('offers only attributes the engine exports', () => {
    for (const snippet of INSPECTOR_ATTRIBUTE_SNIPPETS) expect(typeof (engine as any)[snippet.name]).withContext(snippet.name).toBe('function');
  });

  it('offers every attribute the engine has', () => {
    const offered = new Set(INSPECTOR_ATTRIBUTE_SNIPPETS.map((s) => s.name));
    expect(Object.values(WRITTEN_BY).flat().filter((name) => !offered.has(name))).toEqual([]);
  });

  it('adds the name to the engine import', () => {
    const source = 'import { EntityBehaviour } from "omega-game-engine";\n\nclass A {}';
    expect(engineImportEdit(source, 'range')).toEqual({ line: 1, replaces: 1, text: 'import { EntityBehaviour, range } from "omega-game-engine";' });
  });

  it('adds the name to an engine import on several lines', () => {
    const source = "import { Helper } from './helper';\nimport {\n  EntityBehaviour,\n  header,\n} from 'omega-game-engine';\n\nclass A {}";
    expect(engineImportEdit(source, 'entity')).toEqual({
      line: 2, replaces: 4, text: "import {\n  EntityBehaviour,\n  header,\n  entity,\n} from 'omega-game-engine';",
    });
    expect(engineImportEdit(source, 'header')).toBeNull();
  });

  it('writes a new import after one on several lines, and beside one of types only', () => {
    expect(engineImportEdit("import {\n  a,\n} from './a';\nclass A {}", 'prefab')).toEqual({ line: 4, replaces: 0, text: "import { prefab } from 'omega-game-engine';" });
    expect(engineImportEdit("import type { Scene } from 'omega-game-engine';\n", 'prefab')!.line).toBe(2);
  });

  it('leaves an import that has the name alone', () => {
    expect(engineImportEdit("import { range, header } from 'omega-game-engine';", 'header')).toBeNull();
  });

  it('writes a new import after the others when there is none of the engine', () => {
    const source = "import { Helper } from './helper';\nclass A {}";
    expect(engineImportEdit(source, 'hidden')).toEqual({ line: 2, replaces: 0, text: "import { hidden } from 'omega-game-engine';" });
    expect(engineImportEdit('class A {}', 'hidden')).toEqual({ line: 1, replaces: 0, text: "import { hidden } from 'omega-game-engine';" });
  });
});
