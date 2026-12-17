import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { PrefabImportSettings } from 'omega-game-engine';
import { FileEntry } from '../../asset-paths';
import { ModelImportReport } from '../../model-import.service';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.import_dialog.model_import_dialog');

/**
 * @interface Draft
 * @description Holds the draft settings for a model import before final submission.
 */
interface Draft {
  scale: number;
  collider: 'none' | 'box' | 'convexHull';
  textureMap: { [path: string]: string };
}

/**
 * @component ModelImportDialogComponent
 * @description Manages the user interface and state for reviewing and modifying the results of a model import process.
 * It allows users to adjust settings like scale, collider type, and manually assign missing textures.
 * @param {ModelImportReport[]} reports - An array of reports detailing the outcome of each model import.
 * @param {FileEntry[]} images - A list of project images available for selecting missing textures.
 * @param {string | null} busy - A state indicator showing if an operation is currently busy.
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

  /**
   * @computed
   * @description Calculates the total number of models that failed to import based on the provided reports.
   * @returns {number} The count of failed reports.
   */
  readonly failed = computed(() => this.reports().filter((r) => r.error).length);

  /**
   * @method draft
   * @description Creates a draft configuration for a given model report, using existing settings if available.
   * @param {ModelImportReport} report - The report object for the model.
   * @returns {Draft} A new draft object containing the model's current settings.
   */
  draft(report: ModelImportReport): Draft {
    const existing = this.drafts().get(report.model.id);
    if (existing) return existing;
    return {
      scale: report.settings.scale ?? 1,
      collider: (report.settings.collider as Draft['collider']) ?? 'none',
      textureMap: { ...(report.settings.textureMap ?? {}) },
    };
  }

  /**
   * @method edit
   * @description Updates the draft settings for a specific model report with provided changes.
   * @param {ModelImportReport} report - The report object associated with the model being edited.
   * @param {Partial<Draft>} change - A partial object containing the settings to update.
   */
  edit(report: ModelImportReport, change: Partial<Draft>): void {
    const next = { ...this.draft(report), ...change };
    this.drafts.update((m) => new Map(m).set(report.model.id, next));
  }

  /**
   * @method pickTexture
   * @description Updates the texture map for a model by assigning a specific URI to a texture path.
   * @param {ModelImportReport} report - The report object for the model.
   * @param {string} path - The path of the texture that needs mapping.
   * @param {string} uri - The URI of the texture to assign. If null/empty, the texture is removed from the map.
   */
  pickTexture(report: ModelImportReport, path: string, uri: string): void {
    const map = { ...this.draft(report).textureMap };
    if (uri) map[path] = uri;
    else delete map[path];
    this.edit(report, { textureMap: map });
  }

  /**
   * @method changed
   * @description Determines if the current draft settings for a report differ from the original imported settings.
   * @param {ModelImportReport} report - The report object to check against.
   * @returns {boolean} True if any setting (scale, collider, or textureMap) has been modified in the draft.
   */
  changed(report: ModelImportReport): boolean {
    const d = this.draft(report);
    const s = report.settings;
    return (
      d.scale !== (s.scale ?? 1) ||
      d.collider !== (s.collider ?? 'none') ||
      JSON.stringify(d.textureMap) !== JSON.stringify(s.textureMap ?? {})
    );
  }

  /**
   * @method textureRows
   * @description Generates a unique list of texture paths that need attention for a given report, including missing and already mapped textures.
   * @param {ModelImportReport} report - The report object.
   * @returns {string[]} An array of unique texture paths.
   */
  textureRows(report: ModelImportReport): string[] {
    return [...new Set([...report.missingTextures, ...Object.keys(report.settings.textureMap ?? {})])];
  }

  /**
   * @method submit
   * @description Submits the current draft settings for a specific model report, emitting an event for re-import or placement.
   * @param {ModelImportReport} report - The report object whose settings are being submitted.
   */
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

  /**
   * @method scaleValue
   * @description Parses an input event value to return a valid, positive, finite number for scaling, defaulting to 1 if invalid.
   * @param {Event} event - The DOM event from the input element.
   * @returns {number} The parsed scale value, or 1 if parsing fails or the value is non-positive.
   */
  scaleValue(event: Event): number {
    const v = parseFloat((event.target as HTMLInputElement).value);
    return isFinite(v) && v > 0 ? v : 1;
  }
}