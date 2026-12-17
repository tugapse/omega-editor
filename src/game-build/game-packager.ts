import { AsyncZipDeflate, strToU8, Zip, ZipPassThrough } from 'fflate';
import { BuildAsset, GameAssets } from './game-assets';
import { ASSETS_DIR, GAME_DIR, GAME_FORMAT, GAME_FORMAT_VERSION, GameManifest, MANIFEST_FILE } from './game-format';

/** Already compressed: packing them again only takes time. */
const PACKED = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp3', 'ogg', 'm4a', 'flac', 'woff', 'woff2']);

/** The project's own JSON files: as .json, web servers know their type and compress them. */
const JSON_FILES = new Set(['scene', 'prefab', 'mat']);

/** Makes an exported game's manifest and page. */
export class GamePackager {
  /**
   * Where an asset goes in the game: named by its content, so browsers never show
   * an old copy, equal files are packed once, and the project's file names stay private.
   * @param asset The file.
   */
  static assetFile(asset: BuildAsset): string {
    const own = GameAssets.extension(asset.filename);
    const ext = JSON_FILES.has(own) ? 'json' : own;
    return `${ASSETS_DIR}${asset.sha256?.slice(0, 16) || asset.id}${ext ? `.${ext}` : ''}`;
  }

  /**
   * game.json for a set of files.
   * @param info What the build decided.
   * @param assets The files in the game.
   */
  static manifest(
    info: Omit<GameManifest, 'format' | 'version' | 'assets'>,
    assets: readonly BuildAsset[],
  ): GameManifest {
    return {
      format: GAME_FORMAT,
      version: GAME_FORMAT_VERSION,
      ...info,
      startScene: info.startScene.toLowerCase(),
      scenes: info.scenes.map((s) => ({ ...s, id: s.id.toLowerCase() })),
      assets: Object.fromEntries(assets.map((a) => [a.id.toLowerCase(), GamePackager.assetFile(a)])),
    };
  }

  /**
   * The game's page, from the player's.
   * @param template player/index.html.
   * @param manifest The game.
   */
  static page(template: string, manifest: GameManifest): string {
    const values: Record<string, string> = {
      TITLE: GamePackager.escapeHtml(manifest.name),
      BACKGROUND: GamePackager.escapeHtml(manifest.background),
      BUILD: encodeURIComponent(manifest.build),
    };
    return template.replace(/%(TITLE|BACKGROUND|BUILD)%/g, (_, key: string) => values[key]);
  }

  private static escapeHtml(text: string) {
    return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
  }
}

/** The zip of a game, made as its files come. */
export class GameZip {
  private readonly parts: Uint8Array<ArrayBuffer>[] = [];
  private readonly names = new Set<string>();
  private readonly zip: Zip;
  private readonly finished: Promise<Blob>;

  constructor() {
    let done!: (zip: Blob) => void;
    let failed!: (error: Error) => void;
    this.finished = new Promise<Blob>((resolve, reject) => {
      done = resolve;
      failed = reject;
    });
    // Reported by finish(); a build that stops before has nobody waiting for it.
    this.finished.catch(() => undefined);
    this.zip = new Zip((error, data, final) => {
      if (error) failed(error);
      else {
        this.parts.push(data as Uint8Array<ArrayBuffer>);
        if (final) done(new Blob(this.parts, { type: 'application/zip' }));
      }
    });
  }

  /** How many files it has. */
  get size(): number {
    return this.names.size;
  }

  /** Whether a file is in already. */
  has(name: string): boolean {
    return this.names.has(name);
  }

  /** Adds a file; one that is in already is left alone. */
  add(name: string, content: string | Uint8Array): void {
    if (this.names.has(name)) return;
    this.names.add(name);
    const file = PACKED.has(GameAssets.extension(name)) ? new ZipPassThrough(name) : new AsyncZipDeflate(name, { level: 6 });
    this.zip.add(file);
    file.push(typeof content === 'string' ? strToU8(content) : content, true);
  }

  /** Adds game.json and closes the zip. */
  finish(manifest: GameManifest): Promise<Blob> {
    this.add(GAME_DIR + MANIFEST_FILE, JSON.stringify(manifest));
    this.zip.end();
    return this.finished;
  }

  /** Stops the work in progress (the build was cancelled). */
  abort(): void {
    this.zip.terminate();
  }
}
