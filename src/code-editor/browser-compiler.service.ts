import { Injectable } from '@angular/core';
import { scoped } from '../i18n/i18n';
import { AppUrl } from 'src/app/app-url';
import { ScriptBundling } from './script-bundling';
import { REGISTRATION_SCRIPT, ScriptRegistration } from './script-registration';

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
   * Bundles the provided script files into a single output bundle. Scripts with a
   * `static metadata` are registered by the bundle's `Game` (see ScriptRegistration).
   * @param files A Map where keys are script paths relative to Scripts/ (e.g., `behaviours/Player.ts`) and values are their content.
   * @param entry The script that exports the project's `Game`.
   * @param options `production` makes the code smaller, for an exported game (class names are kept: scenes save them).
   * @returns A Promise resolving to the BundleResult containing the compiled code and any reported issues.
   */
  async bundle(files: Map<string, string>, entry: string, options: { production?: boolean; sourcemap?: 'inline' } = {}): Promise<BundleResult> {
    const esbuild = await this.load();
    try {
      const result = await esbuild.build({
        entryPoints: [REGISTRATION_SCRIPT],
        bundle: true,
        write: false,
        format: 'esm',
        target: 'es2022',
        logLevel: 'silent',
        ...(options.sourcemap ? { sourcemap: options.sourcemap } : {}),
        minifyWhitespace: !options.sourcemap,
        minifySyntax: options.production,
        minifyIdentifiers: options.production,
        keepNames: options.production,
        legalComments: 'none',
        plugins: [ScriptBundling.scriptsPlugin(ScriptRegistration.withEntry(files, entry)), ScriptBundling.enginePlugin(ScriptBundling.engineExportNames())],
      });
      return {
        code: result.outputFiles?.[0]?.text ?? '',
        errors: result.errors.map(ScriptBundling.problem),
        warnings: result.warnings.map(ScriptBundling.problem),
      };
    } catch (error: any) {
      // esbuild throws on errors, with the messages attached.
      if (Array.isArray(error?.errors)) {
        return { code: null, errors: error.errors.map(ScriptBundling.problem), warnings: (error.warnings ?? []).map(ScriptBundling.problem) };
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
        await esbuild.initialize({ wasmURL: AppUrl.to('assets/esbuild/esbuild.wasm'), worker: true });
        return esbuild;
      });
      this.esbuild.catch(() => (this.esbuild = null));
    }
    return this.esbuild;
  }
}

