// Compiles a template's scripts with the editor's own code, and runs its tests.
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild-wasm';

const ENGINE = 'omega-game-engine';
/** The engine reads WebGL's constants when it loads, and Node has none; nothing is drawn here. */
const WEBGL = 'globalThis.WebGL2RenderingContext ??= new Proxy(class {}, { get: (type, key) => type[key] ?? 0 });';

export class TemplateScripts {
  /**
   * @param root The editor's folder.
   * @param temp A folder for what is built here.
   */
  static async create(root, temp) {
    const scripts = new TemplateScripts();
    scripts.root = root;
    scripts.temp = temp;
    globalThis.window = { [ENGINE]: await scripts.load('engine', `export * from '${ENGINE}';`) };
    scripts.editor = await scripts.load(
      'editor',
      `export { ScriptBundling } from './src/code-editor/script-bundling';
       export { ScriptRegistration, REGISTRATION_SCRIPT } from './src/code-editor/script-registration';`,
    );
    return scripts;
  }

  /** Returns the problems of the scripts in a folder: they compile, export a Game and can be loaded. */
  async check(dir, files) {
    if (!files.length) return [];
    const { ScriptBundling, ScriptRegistration, REGISTRATION_SCRIPT } = this.editor;
    const sources = new Map(await Promise.all(files.map(async (f) => [f, await readFile(join(dir, f), 'utf8')])));
    const result = await esbuild
      .build({
        entryPoints: [REGISTRATION_SCRIPT],
        bundle: true,
        write: false,
        format: 'esm',
        target: 'es2022',
        logLevel: 'silent',
        plugins: [ScriptBundling.scriptsPlugin(ScriptRegistration.withEntry(sources)), ScriptBundling.enginePlugin(ScriptBundling.engineExportNames())],
      })
      .catch((error) => error);
    if (!result.outputFiles) return (result.errors ?? []).map(ScriptBundling.problem).map((p) => `Scripts/${p.path ?? ''}:${p.line}: ${p.text}`);

    const file = join(this.temp, `bundle-${Date.now()}.mjs`);
    await writeFile(file, result.outputFiles[0].text);
    try {
      const { Game, scriptNames } = await import(pathToFileURL(file).href);
      if (!Game) return ['Scripts/main.ts does not export a class Game'];
      new Game().registerDependencies();
      console.log(`  ${files.length} scripts, ${scriptNames.length} behaviours: ${scriptNames.join(', ')}`);
      return [];
    } catch (error) {
      return [`the scripts fail when loaded: ${error.stack ?? error}`];
    }
  }

  /** Runs tests written for node:test; their output goes to the terminal. */
  async test(dir, files) {
    if (!files.length) return [];
    const out = join(this.temp, `tests-${Date.now()}`);
    await esbuild.build({ ...this.options(), entryPoints: files.map((f) => join(dir, f)), outdir: out, outExtension: { '.js': '.mjs' } });
    const run = spawnSync(process.execPath, ['--test', '--test-reporter=dot', `${out}/**/*.mjs`], { stdio: 'inherit' });
    return run.status === 0 ? [] : ['its tests fail'];
  }

  /** Bundles code that imports from the editor's folder, and imports it. */
  async load(name, contents) {
    const outfile = join(this.temp, `${name}.mjs`);
    await esbuild.build({ ...this.options(), stdin: { contents, resolveDir: this.root, loader: 'ts' }, outfile });
    return import(pathToFileURL(outfile).href);
  }

  options() {
    return { absWorkingDir: this.root, bundle: true, format: 'esm', platform: 'node', target: 'es2022', logLevel: 'error', banner: { js: WEBGL }, nodePaths: [join(this.root, 'node_modules')] };
  }
}
