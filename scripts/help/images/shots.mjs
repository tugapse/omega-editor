/** The guide's pictures: the project and the scene each one is taken in, and how to get there. */
import { sleep } from './browser.mjs';

export const SHOTS = [
  {
    name: 'new-project', size: [1200, 980],
    async take(editor) {
      await editor.browser.go(`${editor.site}/home`);
      await editor.click('button', 'New project');
      await sleep(3500);
      return editor.picture('.dialog');
    },
  },
  {
    name: 'editor', template: 'golf', scene: 'Hole 1',
    async take(editor) {
      await editor.select('Golfer');
      await editor.asset();
      return editor.picture();
    },
  },
  {
    name: 'scene-tree', template: 'platformer', scene: '1-1 First steps',
    take: (editor) => editor.picture('app-scene-tree', 520),
  },
  {
    name: 'inspector', template: 'golf', scene: 'Hole 1',
    async take(editor) {
      await editor.select('Sun');
      return editor.picture('editor-inpector', 480);
    },
  },
  {
    name: 'settings', template: 'starter-2d', scene: 'Main',
    async take(editor) {
      await editor.menu('Window', 'Project settings');
      return editor.picture('editor-window .window');
    },
  },
  {
    name: 'build', template: 'platformer', scene: '1-1 First steps',
    async take(editor) {
      await editor.menu('Game', 'Build Game…');
      // Only opening it lists what the scene lacks: nothing was changed by hand.
      await editor.click('.modal-footer button', 'Build anyway').catch(() => {});
      await sleep(1500);
      return editor.picture('.dialog');
    },
  },
  {
    name: 'assets', template: 'platformer', scene: '1-1 First steps',
    async take(editor) {
      await editor.asset('Textures');
      return editor.picture('app-assets-explorer');
    },
  },
  {
    name: 'shader-graph', template: 'shader-graph-examples', scene: 'Shader Graph Examples',
    async take(editor) {
      await editor.asset('Shaders', 'Examples', 'Energy Shield.shadergraph');
      return editor.picture('editor-window .window');
    },
  },
  {
    name: 'terrain', template: 'golf', scene: 'Hole 1',
    async take(editor) {
      await editor.expand('Course');
      await editor.select('Terrain');
      return editor.picture();
    },
  },
  {
    name: 'animation', template: 'golf', scene: 'Hole 1',
    async take(editor) {
      await editor.select('Golfer');
      await editor.panel('Animation');
      await editor.choose('editor-model-clip-picker select');
      return editor.picture();
    },
  },
  {
    name: 'tilemap', template: 'mini-rpg', scene: 'Village',
    async take(editor) {
      await editor.asset();
      await editor.select('Ground');
      return editor.picture();
    },
  },
  {
    name: 'sprites', template: 'starter-2d', scene: 'Main',
    async take(editor) {
      await editor.asset();
      await editor.select('Player');
      return editor.picture();
    },
  },
  {
    name: 'sound-mixer', template: 'golf', scene: 'Hole 1',
    async take(editor) {
      await editor.menu('Window', 'Sound Mixer');
      await sleep(1500);
      return editor.picture('editor-window .window');
    },
  },
  {
    name: 'code-editor', template: 'starter-2d', scene: 'Main',
    async take(editor) {
      await editor.asset('Scripts', 'PlayerController.ts');
      await sleep(3000);
      return editor.picture('editor-window .window');
    },
  },
];
