import { reflectComponentType, Type } from '@angular/core';

/**
 * The guide's page about each part of the editor, by the element it is drawn in.
 * The innermost one wins: a material's settings, before the inspector around them.
 * scripts/help.mjs stops the build when a page or an element here does not exist.
 */
export const HELP_TOPICS: Readonly<Record<string, string>> = {
  // The workspace
  'app-editor': 'start/first-scene',
  'editor-main-menu': 'start/first-scene',
  'editor-top-bar': 'scene/viewport',
  'editor-canvas': 'scene/viewport',
  'editor-viewport-toolbar': 'scene/viewport',
  'editor-engine-stats': 'scene/viewport',
  'editor-dock-tabs': 'workspace/windows-and-panels',
  'editor-window-dock': 'workspace/windows-and-panels',
  'editor-shortcuts-window': 'workspace/shortcuts',
  'editor-settings-window': 'workspace/settings',
  'editor-mcp-tokens-section': 'code/ai-assistants',
  // The scene
  'app-scene-tree': 'scene/scene-tree',
  'editor-inpector': 'scene/inspector',
  'editor-reflection-probe-inspector': 'scene/cameras-and-lights',
  'editor-post-process-inspector': 'scene/cameras-and-lights',
  'editor-particle-inspector': 'scene/particles',
  'editor-particle-bar': 'scene/particles',
  'editor-sky-inspector': 'scene/sky-and-water',
  'editor-day-cycle-inspector': 'scene/sky-and-water',
  'editor-water-inspector': 'scene/sky-and-water',
  'editor-water-volume-inspector': 'scene/sky-and-water',
  'editor-physics-inspector': 'scene/physics',
  'editor-project-physics-section': 'scene/physics',
  'editor-project-loading-section': 'workspace/settings',
  // Content
  'app-assets-explorer': 'content/asset-explorer',
  'editor-material-inspector': 'content/materials',
  'editor-material-settings': 'content/materials',
  'editor-texture-inspector': 'content/materials',
  'editor-shader-graph-window': 'content/shader-graph',
  'editor-cubemap-window': 'content/materials',
  'editor-user-node-window': 'content/shader-graph',
  'editor-terrain-inspector': 'content/terrain',
  'editor-new-terrain-dialog': 'content/terrain',
  'editor-heightmap-terrain-dialog': 'content/terrain',
  'editor-prop-creator': 'content/terrain-details',
  // Animation and sound
  'editor-animation-panel': 'animation/animation-panel',
  'editor-pose-bar': 'animation/poses',
  'editor-animator-controller-window': 'animation/animator-controller',
  'editor-animator-controller-section': 'animation/animator-controller',
  'editor-animator-clips': 'animation/animator-controller',
  'editor-audio-inspector': 'animation/sound',
  'editor-sound-mixer': 'animation/sound',
  'editor-project-sound-window': 'animation/sound',
  // 2D
  'editor-sprite-inspector': 'two-d/sprites',
  'editor-sprite-animator-inspector': 'two-d/sprites',
  'editor-sprite-shape-inspector': 'two-d/sprites',
  'editor-project-sprites-section': 'two-d/sprites',
  'editor-tilemap-inspector': 'two-d/tilemaps',
  'editor-ui-inspector': 'two-d/interface',
  'editor-ui-stage': 'two-d/interface',
  // Code
  'editor-behaviour-inspector': 'code/scripts',
  'editor-problems-panel': 'code/scripts',
  'app-script-window': 'code/code-editor',
  'app-omega-code-workspace': 'code/code-editor',
  // The projects
  'app-projects-page': 'start/first-project',
  'app-project-page': 'start/first-project',
  'app-new-project-dialog': 'start/first-project',
  'app-project-settings-dialog': 'workspace/settings',
  'app-build-dialog': 'start/play-and-build',
};

/** The page about what an element is part of. */
export function helpPageAt(element: Element | null): string | undefined {
  for (let at = element; at; at = at.parentElement) {
    const page = HELP_TOPICS[at.localName];
    if (page) return page;
  }
  return undefined;
}

/** The page about a window's content. */
export function helpPageOf(component: Type<unknown>): string | undefined {
  return HELP_TOPICS[reflectComponentType(component)?.selector ?? ''];
}
