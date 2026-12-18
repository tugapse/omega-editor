/**
 * The project's quality profiles as a file: `Settings/Quality.quality`, or any
 * other `.quality` file; with several, the first by path is the one used.
 * Pure: the build reads it too.
 */
import { QualityProfiles, QualityProfileSet, RenderQuality } from 'omega-game-engine';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { EditorDocuments } from '@editor/assets/documents/editor-document';
import { PreviewQuality } from './preview-quality';

const KIND = AssetKinds.ofType('quality');
const FORMAT = KIND.document!;

/** Reads, writes and finds the project's quality file. */
export class QualityDocument {
  static readonly FOLDER = KIND.folder!;
  static readonly NAME = `Quality.${KIND.extensions[0]}`;

  /**
   * The file the project uses, or undefined.
   * @param files The project's files.
   */
  static find<T extends { virtualPath: string }>(files: readonly T[]): T | undefined {
    const own = files.filter((f) => f.virtualPath.toLowerCase().endsWith(`.${KIND.extensions[0]}`));
    return own.sort((a, b) => (a.virtualPath < b.virtualPath ? -1 : 1))[0];
  }

  /**
   * The profiles in a file's text.
   * @throws DocumentError when it is not a quality file or is newer than the editor.
   */
  static read(text: string): QualityProfileSet {
    return QualityProfiles.read(EditorDocuments.read(text, FORMAT).data);
  }

  /** A file's text. */
  static write(set: QualityProfileSet): string {
    return EditorDocuments.write(FORMAT, set);
  }

  /** What a new file has: the engine's presets, High on computers and Low on phones. */
  static defaults(): QualityProfileSet {
    // Not translated: scripts use the names.
    const levels = [RenderQuality.Low, RenderQuality.Medium, RenderQuality.High, RenderQuality.Ultra];
    return {
      profiles: levels.map((q) => ({ name: RenderQuality[q], overrides: PreviewQuality.preset(q) })),
      desktop: RenderQuality[RenderQuality.High],
      mobile: RenderQuality[RenderQuality.Low],
    };
  }
}
