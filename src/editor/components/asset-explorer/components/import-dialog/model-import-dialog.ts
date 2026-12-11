import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { PrefabImportSettings } from 'omega-game-engine';
import { FileEntry } from '../../asset-paths';
import { ModelImportReport } from '../../model-import.service';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.import_dialog.model_import_dialog');

interface Draft {
  scale: number;
  collider: 'none' | 'box' | 'convexHull';
  textureMap: { [path: string]: string };
}

/**
 * What importing models produced: per model, its prefab, what it holds,
 * the textures that were not found (pick a project image for each) and the
 * import settings, with Re-import.
 */
@Component({
  selector: 'app-model-import-dialog',
  standalone: true,
  templateUrl: './model-import-dialog.html',
  styleUrls: ['./model-import-dialog.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelImportDialogComponent {
  protected readonly tr = tr;

  reports = input.required<ModelImportReport[]>();
  /** Project images to choose missing textures from. */
  images = input<FileEntry[]>([]);
  busy = input<string | null>(null);

  reimport = output<{ report: ModelImportReport; settings: PrefabImportSettings }>();
  place = output<ModelImportReport>();
  closed = output<void>();

  private drafts = signal<Map<string, Draft>>(new Map());

  readonly failed = computed(() => this.reports().filter((r) => r.error).length);

  draft(report: ModelImportReport): Draft {
    const existing = this.drafts().get(report.model.id);
    if (existing) return existing;
    return {
      scale: report.settings.scale ?? 1,
      collider: (report.settings.collider as Draft['collider']) ?? 'none',
      textureMap: { ...(report.settings.textureMap ?? {}) },
    };
  }

  edit(report: ModelImportReport, change: Partial<Draft>): void {
    const next = { ...this.draft(report), ...change };
    this.drafts.update((m) => new Map(m).set(report.model.id, next));
  }

  pickTexture(report: ModelImportReport, path: string, uri: string): void {
    const map = { ...this.draft(report).textureMap };
    if (uri) map[path] = uri;
    else delete map[path];
    this.edit(report, { textureMap: map });
  }

  /** True when the draft differs from what the prefab was imported with. */
  changed(report: ModelImportReport): boolean {
    const d = this.draft(report);
    const s = report.settings;
    return (
      d.scale !== (s.scale ?? 1) ||
      d.collider !== (s.collider ?? 'none') ||
      JSON.stringify(d.textureMap) !== JSON.stringify(s.textureMap ?? {})
    );
  }

  /** Missing textures, plus the ones fixed by hand (so they can be changed again). */
  textureRows(report: ModelImportReport): string[] {
    return [...new Set([...report.missingTextures, ...Object.keys(report.settings.textureMap ?? {})])];
  }

  submit(report: ModelImportReport): void {
    const d = this.draft(report);
    const settings: PrefabImportSettings = {};
    if (d.scale !== 1) settings.scale = d.scale;
    if (d.collider !== 'none') settings.collider = d.collider;
    if (Object.keys(d.textureMap).length) settings.textureMap = d.textureMap;
    this.drafts.update((m) => {
      const next = new Map(m);
      next.delete(report.model.id);
      return next;
    });
    this.reimport.emit({ report, settings });
  }

  scaleValue(event: Event): number {
    const v = parseFloat((event.target as HTMLInputElement).value);
    return isFinite(v) && v > 0 ? v : 1;
  }
}
