import { TestBed } from '@angular/core/testing';
import { SceneEntity } from 'omega-game-engine';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorService } from '@editor/core/editor.service';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { VERSIONS } from 'src/app/versions';
import { testProviders } from '../../../testing/test-providers';
import { EditorMainMenu } from 'src/editor/shell/editor-main-menu/editor-main-menu';

describe('EditorMainMenu', () => {
  let menu: EditorMainMenu;

  const flat = (nodes: MenuNode[]): MenuNode[] => nodes.flatMap((n) => [n, ...flat(n.children ?? [])]);
  const items = (id: string) => flat(menu.menus.find((m) => m.id === id)!.items());
  const item = (menuId: string, id: string) => items(menuId).find((n) => n.id === id)!;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [EditorMainMenu], providers: testProviders });
    menu = TestBed.createComponent(EditorMainMenu).componentInstance;
  });

  it('has rows in every menu, each with an id of its own', () => {
    expect(menu.menus.map((m) => m.id)).toEqual(['file', 'edit', 'entity', 'view', 'game', 'window', 'help']);
    for (const { id } of menu.menus) {
      const ids = items(id).map((n) => n.id);
      expect(ids.length).withContext(id).toBeGreaterThan(0);
      expect(new Set(ids).size).withContext(id).toBe(ids.length);
      expect(items(id).filter((n) => !n.label).map((n) => n.id)).withContext(id).toEqual([]);
    }
  });

  it('has the guide and the engine in Help, and the shortcuts in Edit', () => {
    expect(menu.menus.find((m) => m.id === 'help')!.items().map((i) => i.id)).toEqual(['guide', 'engine-guide', 'engine-docs', 'knowledge', 'engine-version']);
    expect(item('edit', 'shortcuts').label).toBe('Keyboard Shortcuts');
    expect(item('help', 'engine-version').label).toContain(VERSIONS.engine);
    expect(VERSIONS.editor).toMatch(/^\d+\.\d+\.\d+/);
    expect(VERSIONS.engine).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('offers what acts on a selection only with one', () => {
    expect(item('edit', 'delete').disabled).toBeTrue();
    const entity = { uuid: 'a', name: 'A' } as SceneEntity;
    TestBed.inject(SceneTreeMenuService).tree = { selectedEntities: () => [entity], primaryEntity: () => entity };
    expect(item('edit', 'delete').disabled).toBeFalse();
    expect(item('edit', 'rename').disabled).toBeFalse();
  });

  it('offers Pause and Stop only in Play', () => {
    const host = { playing: false, isPaused: false, isFullScreen: false, saveSceneToApi: async () => undefined, toggleFullscreen: () => undefined };
    TestBed.inject(EditorHostService).host = host;
    expect(item('game', 'stop').disabled).toBeTrue();
    expect(item('file', 'save').disabled).toBeFalse();
    host.playing = true;
    expect(item('game', 'pause').disabled).toBeFalse();
    expect(item('game', 'stop').disabled).toBeFalse();
    expect(item('file', 'save').disabled).toBeTrue();
  });

  it('marks the view in use', () => {
    const editor = TestBed.inject(EditorService);
    editor.viewMode.set('game');
    expect(item('view', 'game-view').checked).toBeTrue();
    expect(item('view', 'scene-view').checked).toBeFalse();
    expect(item('view', 'view-2d').disabled).toBeTrue();
  });
});
