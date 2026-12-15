import { Injectable } from '@angular/core';
import type { Message, Plugin } from 'esbuild-wasm';
import { appUrl } from 'src/app/app-url';
import { scoped } from '../i18n/i18n';

const tr = scoped('code_editor.browser_compiler');

/**
 * @interface BundleProblem
 * @description Represents a specific problem (error or warning) reported by esbuild.
 */
export interface BundleProblem {
  path: string | null;
  line: number;
  column: number;
  text: string;
}

/**
 * @interface BundleResult
 * @description Contains the final output of the bundling process, including code, errors, and warnings.
 */
export interface BundleResult {
  code: string | null;
  errors: BundleProblem[];
  warnings: BundleProblem[];
}

type Esbuild = typeof import('esbuild-wasm');

const ENGINE_MODULE = 'omega-game-engine';
const NS_SCRIPTS = 'omega-scripts';
const NS_ENGINE = 'omega-engine-global';

/**
 * Bundles the project's scripts in the browser with esbuild-wasm (replaces
 * omega-code-service). The wasm (~14 MB) is loaded on the first compile only.
 *
 * `omega-game-engine` is not bundled: imports of it read the engine the editor
 * already put on `window['omega-game-engine']`, exactly as the old service did.
 * @class BrowserCompilerService
 * @description Manages the loading and execution of esbuild-wasm to compile project scripts.
 * @injectable
 */
@Injectable({ providedIn: 'root' })
export class BrowserCompilerService {
  private esbuild: Promise<Esbuild> | null = null;

  /**
   * Bundles the provided script files into a single output bundle.
   * @param files A Map where keys are script paths relative to Scripts/ (e.g., `behaviours/Player.ts`) and values are their content.
   * @param entry The entry point script path.
   * @param options `production` makes the code smaller, for an exported game (class names are kept: scenes save them).
   * @returns A Promise resolving to the BundleResult containing the compiled code and any reported issues.
   */
  async bundle(files: Map<string, string>, entry: string, options: { production?: boolean } = {}): Promise<BundleResult> {
    const esbuild = await this.load();
    try {
      const result = await esbuild.build({
        entryPoints: [entry],
        bundle: true,
        write: false,
        format: 'esm',
        target: 'es2022',
        logLevel: 'silent',
        minifyWhitespace: true,
        minifySyntax: options.production,
        minifyIdentifiers: options.production,
        keepNames: options.production,
        legalComments: 'none',
        plugins: [scriptsPlugin(files), engineGlobalPlugin(engineExportNames())],
      });
      return {
        code: result.outputFiles?.[0]?.text ?? '',
        errors: result.errors.map(toProblem),
        warnings: result.warnings.map(toProblem),
      };
    } catch (error: any) {
      // esbuild throws on errors, with the messages attached.
      if (Array.isArray(error?.errors)) {
        return { code: null, errors: error.errors.map(toProblem), warnings: (error.warnings ?? []).map(toProblem) };
      }
      throw error;
    }
  }

  /**
   * Lazily loads and initializes the esbuild-wasm instance.
   * @returns A Promise that resolves to the initialized Esbuild instance.
   */
  private load(): Promise<Esbuild> {
    if (!this.esbuild) {
      this.esbuild = import('esbuild-wasm').then(async (mod) => {
        // CommonJS package: the API is on `default` once bundled.
        const esbuild: Esbuild = (mod as any).default ?? mod;
        await esbuild.initialize({ wasmURL: appUrl('assets/esbuild/esbuild.wasm'), worker: true });
        return esbuild;
      });
      this.esbuild.catch(() => (this.esbuild = null));
    }
    return this.esbuild;
  }
}

/**
 * Converts an esbuild Message object into the standardized BundleProblem interface.
 * @param message The message object from esbuild.
 * @returns A BundleProblem object.
 */
function toProblem(message: Message): BundleProblem {
  return {
    path: scriptPath(message.location?.file),
    line: message.location?.line ?? 1,
    column: (message.location?.column ?? 0) + 1,
    text: message.text,
  };
}

/** The script's own path: esbuild puts the plugin's namespace before it (`omega-scripts:Player.ts`). */
function scriptPath(file: string | undefined): string | null {
  if (!file) return null;
  const prefix = `${NS_SCRIPTS}:`;
  return file.startsWith(prefix) ? file.slice(prefix.length) : file;
}

/**
 * Names the engine exports, read from the global the editor sets in main.ts.
 * @returns An array of strings representing the names of exported functions/variables from the game engine.
 */
export function engineExportNames(): string[] {
  const engine = (window as any)[ENGINE_MODULE] ?? {};
  return Object.keys(engine).filter((k) => k !== 'default' && /^[A-Za-z_$][\w$]*$/.test(k));
}

/**
 * Resolves a script path relative to an importer, checking for common extensions and index files.
 * @param files A Map containing all available script contents.
 * @param importer The path of the file performing the import.
 * @param spec The requested module specifier (e.g., './Player').
 * @returns The fully resolved path string if found, or null otherwise.
 */
export function resolveScript(files: Map<string, string>, importer: string, spec: string): string | null {
  const base = importer.includes('/') ? importer.slice(0, importer.lastIndexOf('/') + 1) : '';
  const parts: string[] = [];
  for (const segment of (base + spec).split('/')) {
    if (segment === '' || segment === '.') continue;
    if (segment === '..') {
      if (parts.length === 0) return null;
      parts.pop();
    } else {
      parts.push(segment);
    }
  }
  const path = parts.join('/');
  for (const candidate of [path, `${path}.ts`, `${path}.js`, `${path}/index.ts`]) {
    if (files.has(candidate)) return candidate;
  }
  return null;
}

/**
 * Creates the esbuild plugin responsible for handling script resolution and loading from the provided file map.
 * @param files A Map containing all script contents.
 * @returns An esbuild Plugin object.
 */
function scriptsPlugin(files: Map<string, string>): Plugin {
  return {
    name: 'omega-scripts',
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        if (args.path === ENGINE_MODULE) return undefined;
        if (args.kind === 'entry-point') {
          return files.has(args.path) ? { path: args.path, namespace: NS_SCRIPTS } : { errors: [{ text: tr('error.missing_entry_script', { path: args.path }) }] };
        }
        if (!args.path.startsWith('.')) {
          return { errors: [{ text: tr('error.unsupported_import', { path: args.path, ENGINE_MODULE: ENGINE_MODULE }) }] };
        }
        const resolved = resolveScript(files, args.importer, args.path);
        return resolved ? { path: resolved, namespace: NS_SCRIPTS } : { errors: [{ text: tr('error.script_not_found', { path: args.path }) }] };
      });
      build.onLoad({ filter: /.*/, namespace: NS_SCRIPTS }, (args) => ({
        contents: files.get(args.path)!,
        loader: args.path.endsWith('.js') ? 'js' : 'ts',
      }));
    },
  };
}

/**
 * Creates the esbuild plugin responsible for mocking imports of 'omega-game-engine' to read from the global window object.
 * @param exportNames An array of names of exports available on the global engine object.
 * @returns An esbuild Plugin object.
 */
function engineGlobalPlugin(exportNames: string[]): Plugin {
  return {
    name: 'omega-engine-global',
    setup(build) {
      build.onResolve({ filter: /^omega-game-engine$/ }, (args) => ({ path: args.path, namespace: NS_ENGINE }));
      build.onLoad({ filter: /.*/, namespace: NS_ENGINE }, () => ({
        contents: `const g = window['${ENGINE_MODULE}'];
if (!g) console.error("'${ENGINE_MODULE}' is missing on window.");
${exportNames.map((k) => `export const ${k} = g['${k}'];`).join('\n')}
export default g;`,
        loader: 'js',
      }));
    },
  };
}