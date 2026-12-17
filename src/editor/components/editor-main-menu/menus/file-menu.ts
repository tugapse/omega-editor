import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/context-menu/context-menu.model';
import { FileEntry } from '@editor/components/asset-explorer/asset-paths';
import { AssetsExplorerService } from '@editor/components/asset-explorer/assets-explorer.service';
import { EditorExitService } from '@editor/services/editor-exit.service';
import { EditorHostService } from '@editor/services/editor-host.service';
import { EditorStateService } from '@editor/services/editor-state.service';
import { scoped } from '../../../../i18n/i18n';
import { PanelsService } from '../panels.service';
import { GameBuildLauncher } from '../game-build-launcher';
import { GameAssets } from 'src/game-build/game-assets';

const tr = scoped('editor.editor_main_menu');

/** The scene and the project's files, and the ways out. */
@Injectable({ providedIn: 'root' })
export class FileMenu {
  private readonly explorer = inject(AssetsExplorerService);
  private readonly panels = inject(PanelsService);
  private readonly exit = inject(EditorExitService);
  private readonly host = inject(EditorHostService);
  private readonly state = inject(EditorStateService);
  private readonly builds = inject(GameBuildLauncher);

  items(): MenuNode[] {
    const prefab = this.openFile()?.type === 'prefab';
    const scenes = this.scenes();
    return [
      {
        id: 'save', label: tr(prefab ? 'menu.save_prefab' : 'menu.save_scene'), icon: 'fa-floppy-disk', shortcut: 'Ctrl+S',
        disabled: !this.host.host || this.host.host.playing, run: () => this.host.host?.saveSceneToApi(),
      },
      { id: 'new', label: tr('menu.new'), icon: 'fa-file-circle-plus', separatorBefore: true, children: this.newItems() },
      { id: 'open-scene', label: tr('menu.open_scene'), icon: 'fa-folder-open', disabled: !scenes.length, children: scenes },
      { id: 'upload', label: tr('menu.upload'), icon: 'fa-upload', run: () => this.upload() },
      { id: 'build', label: tr('menu.build_game'), icon: 'fa-rocket', separatorBefore: true, run: () => this.builds.open() },
      { id: 'project', label: tr('menu.project_page'), icon: 'fa-arrow-left', separatorBefore: true, run: () => this.exit.toProject() },
      { id: 'projects', label: tr('menu.all_projects'), icon: 'fa-table-cells-large', run: () => this.exit.toProjects() },
      { id: 'log-out', label: tr('menu.log_out'), icon: 'fa-right-from-bracket', run: () => this.exit.logOut() },
    ];
  }

  /** Files made here are named in the Asset Explorer, so it is shown first. */
  private newItems(): MenuNode[] {
    const make = (id: string, label: string, icon: string, run: () => Promise<void>): MenuNode => ({
      id: `new-${id}`, label, icon, run: () => (this.panels.showAssets(), run()),
    });
    return [
      make('scene', tr('menu.new_scene'), 'fa-film', () => this.explorer.newScene()),
      make('script', tr('menu.new_script'), 'fa-file-code', () => this.explorer.newScript()),
      make('folder', tr('menu.new_folder'), 'fa-folder-plus', () => this.explorer.newFolder()),
      {
        id: 'new-detail', label: tr('menu.new_terrain_detail'), icon: 'fa-seedling', separatorBefore: true,
        children: [
          make('tree', tr('menu.detail_tree'), 'fa-tree', () => this.explorer.newProp('tree')),
          make('grass', tr('menu.detail_grass'), 'fa-seedling', () => this.explorer.newProp('grass')),
          make('stone', tr('menu.detail_stone'), 'fa-gem', () => this.explorer.newProp('stone')),
          make('rock', tr('menu.detail_rock'), 'fa-mountain', () => this.explorer.newProp('rock')),
        ],
      },
    ];
  }

  private scenes(): MenuNode[] {
    const files = this.explorer.files().filter((f) => f.type === 'scene');
    const names = new Map(GameAssets.scenes(files.map((f) => ({ id: f.id, virtualPath: f.path }))).map((s) => [s.id, s.name]));
    const openId = this.state.activeProject()?.scene;
    return files
      .map((file): MenuNode => ({
        id: `scene-${file.id}`, label: names.get(file.id) ?? file.name, checked: file.id === openId, radio: true,
        run: () => (file.id === openId ? undefined : this.explorer.openScene(file)),
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  private openFile(): FileEntry | undefined {
    const id = this.state.activeProject()?.scene;
    return id ? this.explorer.findFile(id) : undefined;
  }

  private upload(): void {
    this.panels.showAssets();
    this.explorer.uploadAsked.set(true);
  }
}
