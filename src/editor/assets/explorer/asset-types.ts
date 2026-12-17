import { AssetKinds } from './asset-kinds';
import { scoped } from '../../../i18n/i18n';
import { AssetPaths } from './asset-paths';

const tr = scoped('editor.asset_explorer.asset_paths');

/** An asset's type: from its name, and how it shows. */
export class AssetTypes {
  /**
   * Determines the asset type based on the file name's extension.
   * @param name The file name string.
   * @returns The corresponding asset type string, defaulting to 'raw'.
   */
  static ofName(name: string): string {
    return AssetKinds.ofExtension(AssetPaths.extension(name)).type;
  }

  /**
   * Retrieves the user-friendly label for a given asset type.
   * @param type The asset type string.
   * @returns The localized label, defaulting to the 'raw' label.
   */
  static label(type: string): string {
    return tr(AssetKinds.ofType(type).labelKey);
  }

  /**
   * Retrieves the Font Awesome icon class name for a given asset type.
   * @param type The asset type string.
   * @returns The icon class name, defaulting to the 'raw' icon.
   */
  static icon(type: string): string {
    return AssetKinds.ofType(type).icon;
  }
}
