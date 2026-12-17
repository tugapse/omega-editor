import { computed, effect, inject, Injectable, Signal, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { PropCategory } from '@editor/scene/props/prop-types';
import { ASSET_URI_PREFIX } from '@editor/scene/texture-refs';
import { PropChoice } from './prop-library.utils';
import { PropDocumentFile } from '@editor/scene/props/prop-document';

/** A project prop the terrain can use: its baked file and its category. */
interface CatalogProp extends PropChoice {
  category: PropCategory;
}

/**
 * The project's terrain details (props) by category, for the terrain's
 * libraries. A prop counts once it has been baked (its .prop.bin is beside
 * it); entries point at the baked file. Categories are read from each .prop
 * once per version of the file.
 */
@Injectable({ providedIn: 'root' })
export class TerrainPropCatalogService {
  private readonly api = inject(AssetService);
  private readonly explorer = inject(AssetsExplorerService);
  /** Category of each .prop by id and content hash. */
  private readonly categories = new Map<string, PropCategory | null>();
  private readonly version = signal(0);

  /** Every baked project prop. */
  private readonly props = computed<CatalogProp[]>(() => {
    this.version();
    const files = this.explorer.files();
    const byPath = new Map(files.map((f) => [f.path, f]));
    const out: CatalogProp[] = [];
    for (const f of files) {
      if (!f.path.endsWith('.prop') || f.deletedAt) continue;
      const baked = byPath.get(`${f.folder ? `${f.folder}/` : ''}${PropDocumentFile.bakedName(f.name)}`);
      const category = this.categories.get(`${f.id}:${f.sha256}`);
      if (!baked || !category) continue;
      out.push({ asset: `${ASSET_URI_PREFIX}${baked.id}`, label: f.path.replace(/\.prop$/, ''), category });
    }
    return out.sort((a, b) => a.label!.localeCompare(b.label!));
  });

  constructor() {
    // Reads the category of props not seen yet (or changed) as the file list changes.
    effect(() => {
      const projectId = this.explorer.projectId();
      const files = this.explorer.files().filter((f) => f.path.endsWith('.prop') && !f.deletedAt);
      if (projectId) void this.readCategories(projectId, files.map((f) => ({ id: f.id, sha: f.sha256 })));
    });
  }

  /**
   * The project's baked props of a category, by path.
   * @param category The category.
   */
  of(category: PropCategory): Signal<PropChoice[]> {
    return computed(() => this.props().filter((p) => p.category === category));
  }

  /**
   * The path of a prop entry's baked file, or null.
   * @param asset `asset://<id>`.
   */
  labelOf(asset: string): string | null {
    return this.props().find((p) => p.asset === asset)?.label ?? null;
  }

  private async readCategories(projectId: string, files: { id: string; sha: string }[]): Promise<void> {
    const todo = files.filter((f) => !this.categories.has(`${f.id}:${f.sha}`));
    if (!todo.length) return;
    for (const f of todo) this.categories.set(`${f.id}:${f.sha}`, null);
    await Promise.all(todo.map(async (f) => {
      try {
        const doc = PropDocumentFile.read(await firstValueFrom(this.api.getTextAssetContent(projectId, f.id)));
        this.categories.set(`${f.id}:${f.sha}`, doc.category);
      } catch {
        // Not a prop this editor reads: left out.
      }
    }));
    this.version.update((v) => v + 1);
  }
}
