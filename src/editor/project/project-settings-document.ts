import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { EditorDocuments } from '@editor/assets/documents/editor-document';
import { ProjectSettings, ProjectSettingsData } from 'src/runtime/project-settings';

const KIND = AssetKinds.ofType('project');
const FORMAT = KIND.document!;

/** The project's settings file (Settings/Project.project): finding, reading and writing it. */
export class ProjectSettingsDocument {
  static readonly FOLDER = KIND.folder!;
  static readonly NAME = `Project.${KIND.extensions[0]}`;
  static readonly PATH = `${ProjectSettingsDocument.FOLDER}/${ProjectSettingsDocument.NAME}`;

  /** The project's settings file among its files: the first by path when there are more. */
  static find<T extends { virtualPath: string }>(files: readonly T[]): T | undefined {
    const own = files.filter((f) => f.virtualPath.toLowerCase().endsWith(`.${KIND.extensions[0]}`));
    return own.sort((a, b) => (a.virtualPath < b.virtualPath ? -1 : 1))[0];
  }

  static read(text: string): ProjectSettings {
    return ProjectSettingsData.read(EditorDocuments.read(text, FORMAT).data);
  }

  static write(settings: ProjectSettings): string {
    return EditorDocuments.write(FORMAT, settings);
  }
}
