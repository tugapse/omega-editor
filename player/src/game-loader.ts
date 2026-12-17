import { JsonSerializedData, LoadedImage, ResourceLoader, Resources } from 'omega-game-engine';
import { GAME_DIR, GameManifest, MANIFEST_FILE, GameFormat } from '../../src/game-build/game-format';

/**
 * How the engine loads files inside an exported game: `asset://<id>` is a
 * file next to game.json. Images become ImageBitmaps, as in the editor, so
 * textures come out the same.
 */
export class GameLoader implements ResourceLoader {
  private started = 0;
  private done = 0;
  /** Called as files arrive, with how many of those asked for are here. */
  onProgress: ((done: number, started: number) => void) | null = null;

  constructor(private readonly manifest: GameManifest) {}

  /** Makes the engine load through this loader. */
  register(): void {
    Resources.setLoader(this);
    // Cubemaps load their faces from URLs, not through the loader.
    Resources.setUriResolver((uri) => this.url(uri));
  }

  /** The compiled scripts' URL, or null. */
  get scriptsUrl(): string | null {
    return this.manifest.scripts ? `${GameLoader.fileUrl(this.manifest.scripts)}?v=${this.manifest.build}` : null;
  }

  async loadText(uri: string): Promise<string> {
    return (await this.fetch(uri)).text();
  }

  async loadBinary(uri: string): Promise<ArrayBuffer> {
    return (await this.fetch(uri)).arrayBuffer();
  }

  async loadImage(uri: string): Promise<LoadedImage> {
    return createImageBitmap(await (await this.fetch(uri)).blob());
  }

  async loadJson(id: string): Promise<JsonSerializedData> {
    return JSON.parse(await this.loadText(`asset://${id}`));
  }

  private url(uri: string): string {
    const id = GameFormat.assetId(uri);
    if (!id) return uri;
    const file = this.manifest.assets[id];
    if (!file) throw new Error(`${uri} is not in this build.`);
    return GameLoader.fileUrl(file);
  }

  private async fetch(uri: string): Promise<Response> {
    this.started++;
    try {
      return await GameLoader.fetchFile(this.url(uri), uri);
    } finally {
      this.done++;
      this.onProgress?.(this.done, this.started);
    }
  }

  /** Reads game.json, never from the browser's cache: it says where everything else is. */
  static async manifest(): Promise<GameManifest> {
    const response = await GameLoader.fetchFile(GameLoader.fileUrl(MANIFEST_FILE), MANIFEST_FILE, { cache: 'no-cache' });
    return GameFormat.parseManifest(await response.json());
  }

  private static fileUrl(file: string) {
    return new URL(GAME_DIR + file, document.baseURI).href;
  }

  private static async fetchFile(url: string, what: string, init?: RequestInit): Promise<Response> {
    const response = await fetch(url, init);
    if (!response.ok) throw new Error(`Could not load ${what} (HTTP ${response.status}).`);
    return response;
  }
}
