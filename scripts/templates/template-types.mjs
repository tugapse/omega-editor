// Checks the types of a template's scripts as the code editor does (see
// setCompilerOptions in monaco.service.ts): strict, with the engine's typings alone.
import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import ts from 'typescript';

export class TemplateTypes {
  constructor(typings) {
    this.typings = typings;
  }

  /**
   * @param engine The engine's .d.ts.
   * @param temp A folder outside any node_modules: scripts cannot import what the engine does.
   */
  static async create(engine, temp) {
    const typings = join(temp, 'omega-game-engine.d.ts');
    await cp(engine, typings);
    return new TemplateTypes(typings);
  }

  /** Returns the type errors of some files, named relative to a folder. */
  check(root, files) {
    const program = ts.createProgram(files.map((f) => join(root, f)), {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      noEmit: true,
      strict: true,
      allowJs: true,
      checkJs: true,
      skipLibCheck: true,
      types: [],
      paths: { 'omega-game-engine': [this.typings] },
    });
    return ts.getPreEmitDiagnostics(program).map((d) => {
      const text = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      if (!d.file) return text;
      const { line } = d.file.getLineAndCharacterOfPosition(d.start ?? 0);
      return `${d.file.fileName.replace(`${root}/`, '')}:${line + 1}: ${text}`;
    });
  }
}
