import { engineImportEdit, INSPECTOR_ATTRIBUTE_SNIPPETS } from 'src/code-editor/inspector-attribute-snippets';
import * as engine from 'omega-game-engine';

describe('inspector attribute snippets', () => {
  it('offers only attributes the engine exports', () => {
    for (const snippet of INSPECTOR_ATTRIBUTE_SNIPPETS) expect(typeof (engine as any)[snippet.name]).withContext(snippet.name).toBe('function');
  });

  it('adds the name to the engine import', () => {
    const source = 'import { EntityBehaviour } from "omega-game-engine";\n\nclass A {}';
    expect(engineImportEdit(source, 'range')).toEqual({ line: 1, replace: true, text: "import { EntityBehaviour, range } from 'omega-game-engine';" });
  });

  it('leaves an import that has the name alone', () => {
    expect(engineImportEdit("import { range, header } from 'omega-game-engine';", 'header')).toBeNull();
  });

  it('writes a new import after the others when there is none of the engine', () => {
    const source = "import { Helper } from './helper';\nclass A {}";
    expect(engineImportEdit(source, 'hidden')).toEqual({ line: 2, replace: false, text: "import { hidden } from 'omega-game-engine';" });
    expect(engineImportEdit('class A {}', 'hidden')).toEqual({ line: 1, replace: false, text: "import { hidden } from 'omega-game-engine';" });
  });
});
