/** Checks that the guide's scripts compile against the engine, as they would in a project. */
import { join } from 'node:path';
import ts from 'typescript';
import { root } from '../lib/lang-files.mjs';

const BLOCK = /```ts\n([\s\S]*?)```/g;
const OPTIONS = {
  noEmit: true, strict: true, skipLibCheck: true, noImplicitOverride: true,
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'], types: [],
};

/** A piece of a script, such as one method, is checked inside a class. */
const whole = (code) => /^(import|export) /m.test(code) ? code
  : `import { ScriptBehaviour } from "omega-game-engine";\nexport class Example extends ScriptBehaviour {\n${code}}\n`;

/** @param {{ where: string, markdown: string }[]} pages @returns {string[]} What does not compile. */
export function codeProblems(pages) {
  /** Beside node_modules, where the engine is found; none is written. */
  const files = new Map();
  for (const { where, markdown } of pages) {
    [...markdown.matchAll(BLOCK)].forEach((match, i) => {
      files.set(join(root, `help-example-${files.size}.ts`), { where: `${where}, example ${i + 1}`, code: whole(match[1]) });
    });
  }
  const host = ts.createCompilerHost(OPTIONS);
  const { getSourceFile, fileExists, readFile } = host;
  host.fileExists = (name) => files.has(name) || fileExists.call(host, name);
  host.readFile = (name) => files.get(name)?.code ?? readFile.call(host, name);
  host.getSourceFile = (name, version, ...more) => files.has(name)
    ? ts.createSourceFile(name, files.get(name).code, version) : getSourceFile.call(host, name, version, ...more);
  const program = ts.createProgram([...files.keys()], OPTIONS, host);
  return ts.getPreEmitDiagnostics(program).map((d) => {
    const line = d.file ? d.file.getLineAndCharacterOfPosition(d.start).line : 0;
    const from = d.file && files.get(d.file.fileName);
    return `${from?.where ?? d.file?.fileName ?? 'help'}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')} (${from?.code.split('\n')[line].trim() ?? ''})`;
  });
}
