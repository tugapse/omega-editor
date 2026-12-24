/**
 * @description Defines the configuration structure for a window instance within the editor.
 * This interface specifies all necessary properties to initialize and manage a window component.
 */
import { Type } from '@angular/core';
import type { DockZone } from '../docking/dock-zones';

/** Where a window is when it does not float: docked in the workspace, or in a browser window of its own. */
export type WindowPlace = DockZone | 'popout';

/** A floating window's position and size, in viewport pixels. */
export interface WindowBounds {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

/**
 * @interface WindowConfig
 * @description Configuration object detailing the properties of a specific editor window.
 */
export interface WindowConfig {
  /**
   * @property {string} id - A unique identifier for the window.
   */
  id: string;
  /**
   * @property {string} title - The display title shown in the window's title bar.
   */
  title: string;
  /**
   * @property {string} iconName - The name or identifier for the window's icon.
   */
  iconName: string;
  /**
   * @property {string} footer - Content or text displayed in the window's footer area.
   */
  footer: string;
  /**
   * @property {boolean} [isMaximized] - Optional flag indicating if the window should start maximized.
   */
  isMaximized?: boolean;
  /**
   * @property {boolean} [isMinimized] - Hidden, with a button in the window dock. What it shows stays alive.
   */
  isMinimized?: boolean;
  /**
   * @property {Type<any>} component - The Angular component type to be rendered inside the window.
   */
  component: Type<any>;
  /**
   * @property {Record<string, unknown>} [inputs] - Optional map of input properties to pass to the component.
   */
  inputs?: Record<string, unknown>;
  /**
   * @property {number} zIndex - The stacking order index for the window. Higher values appear on top.
   */
  zIndex: number;
  /** What kind of window it is (e.g. 'script'): the next one of its kind opens docked where this one was. */
  kind?: string;
  /** Where it is; absent while it floats. */
  place?: WindowPlace;
  /** Where it floats, once it was moved from its first place. */
  bounds?: WindowBounds;
}
