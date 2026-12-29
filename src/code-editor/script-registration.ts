import { ENTRY_SCRIPT, ScriptPaths } from './script-paths';
import { ScriptMetadataSource } from './script-metadata-source';

/** The bundle's entry: made on every build, never saved in the project. */
export const REGISTRATION_SCRIPT = '__omega_registration__.ts';

/**
 * Registers the project's scripts through its `Game`, so nobody writes
 * `addDependency` by hand. The bundle starts in a module that extends the
 * `Game` of main.ts and registers every class with a `static metadata`. The
 * editor and an exported game both call `registerDependencies`, so it works in both.
 */
export class ScriptRegistration {
  /**
   * The scripts plus the module the bundle starts in.
   * @param files The scripts, by path relative to Scripts/.
   * @param entry The script with the project's `Game`.
   */
  static withEntry(files: ReadonlyMap<string, string>, entry = ENTRY_SCRIPT): Map<string, string> {
    return new Map([...files, [REGISTRATION_SCRIPT, ScriptRegistration.module(files, entry)]]);
  }

  /**
   * The code of the module the bundle starts in. It exports `Game` and
   * `scriptNames`, the names registered from metadata.
   * @param files The scripts, by path as ScriptPaths has it.
   * @param entry The script with the project's `Game`; without it, the game is the plain engine.
   */
  static module(files: ReadonlyMap<string, string>, entry = ENTRY_SCRIPT): string {
    const described = [...files].filter(([, source]) => ScriptMetadataSource.has(source)).map(([path]) => path).sort(ScriptRegistration.packagesFirst);
    const from = (path: string) => JSON.stringify(path.startsWith('/') ? `..${path}` : `./${path}`);
    return `import * as engine from "omega-game-engine";
${files.has(entry) ? `import * as main from ${from(entry)};` : 'const main = { Game: engine.Engine };'}
${described.map((path, i) => `import * as script${i} from ${from(path)};`).join('\n')}

const { ClassType, EntityBehaviour, ObjectInstanciator, RendererBehaviour } = engine as any;
const modules: any[] = [${described.map((_, i) => `script${i}`).join(', ')}];
const scripts = new Map<string, any>();

for (const type of new Set<any>(modules.flatMap((module) => Object.values(module)))) {
    if (typeof type !== "function" || !Object.hasOwn(type, "metadata") || !(type.prototype instanceof EntityBehaviour)) continue;
    const name = type.metadata?.name;
    if (!name) console.error("A script's metadata has no name: it was not registered.", type);
    else if ((engine as any)[name]) console.error(\`The script "\${name}" has the name of an engine class: it was not registered.\`);
    else {
        if (scripts.has(name)) console.warn(\`Two scripts are named "\${name}" in their metadata: only the last one is used.\`);
        scripts.set(name, type);
    }
}

function register(name: string, type: any): void {
    const renders = type.prototype instanceof RendererBehaviour;
    const create = (...args: any[]) => {
        const behaviour = renders ? new type(...args) : new type();
        // Scenes find the class again by this name.
        behaviour._className = name;
        return behaviour;
    };
    ObjectInstanciator.addDependency(name, create, {
        type: renders ? ClassType.RenderBehaviour : ClassType.EntityBehaviour,
        path: "",
        ...type.metadata,
    });
}

const Base = (main as any)["Game"];

export const Game = Base && class Game extends Base {
    registerDependencies() {
        super.registerDependencies();
        scripts.forEach((type, name) => register(name, type));
    }
};

export const scriptNames = [...scripts.keys()];

/** The scripts of Packages/ compiled here: see ScriptRegistration.hasPackages. */
export const packageScripts = ${JSON.stringify([...files.keys()].filter((path) => path.startsWith('/')).map(encodeURIComponent))};
`;
  }

  /**
   * Whether compiled scripts have these ones of Packages/. The editor did not always compile them, and
   * a folder may have been moved there since.
   * @param code The compiled scripts.
   * @param paths Paths as ScriptPaths has them.
   */
  static hasPackages(code: string, paths: readonly string[]): boolean {
    return paths.every((path) => code.includes(encodeURIComponent(path)));
  }

  /** The last script of a name is the one used: the project's own, before a package's. */
  private static packagesFirst(a: string, b: string): number {
    return Number(ScriptPaths.isOfPackage(b)) - Number(ScriptPaths.isOfPackage(a)) || (a < b ? -1 : 1);
  }
}
