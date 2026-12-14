/**
 * @fileoverview Configuration settings for the editor component.
 * @module editor.configs
 */
import { Colors } from 'omega-game-engine';

/**
 * @typedef {object} EditorSettings
 * @description Defines the configuration parameters for the editor interface.
 */
export const EditorSettings = {
  /**
   * @type {object}
   * @description Settings specific to the editor window display.
   */
  editorWindow: {
    /**
     * @type {Colors}
     * @description The color used for rendering the grid lines within the editor window.
     */
    gridColor: Colors.silver,
  },
};