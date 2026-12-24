import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { EditorShortcutsService } from '@editor/shell/shortcuts-window/editor-shortcuts.service';
import { PlayShortcutsService } from '@editor/shell/shortcuts-window/play-shortcuts.service';
import { scoped } from '../../../i18n/i18n';
import { BarMenu, MenuBar } from '../menu-bar/menu-bar';
import { EditMenu } from './menus/edit-menu';
import { EntityMenu } from './menus/entity-menu';
import { FileMenu } from './menus/file-menu';
import { GameMenu } from './menus/game-menu';
import { HelpMenu } from './menus/help-menu';
import { ViewMenu } from './menus/view-menu';
import { WindowMenu } from './menus/window-menu';

const tr = scoped('editor.editor_main_menu');

/** The editor's menu bar. Each menu is a class of its own in `menus/`. */
@Component({
  selector: 'editor-main-menu',
  imports: [MenuBar],
  template: `<editor-menu-bar [menus]="menus" [attr.aria-label]="label" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorMainMenu implements OnInit, OnDestroy {
  private readonly shortcuts = inject(EditorShortcutsService);
  private readonly playShortcuts = inject(PlayShortcutsService);
  protected readonly label = tr('label.menu_bar');

  readonly menus: BarMenu[] = [
    EditorMainMenu.menu('file', tr('menu.file'), inject(FileMenu)),
    EditorMainMenu.menu('edit', tr('menu.edit'), inject(EditMenu)),
    EditorMainMenu.menu('entity', tr('menu.entity'), inject(EntityMenu)),
    EditorMainMenu.menu('view', tr('menu.view'), inject(ViewMenu)),
    EditorMainMenu.menu('game', tr('menu.game'), inject(GameMenu)),
    EditorMainMenu.menu('window', tr('menu.window'), inject(WindowMenu)),
    EditorMainMenu.menu('help', tr('menu.help'), inject(HelpMenu)),
  ];

  ngOnInit(): void {
    this.shortcuts.start();
    this.playShortcuts.start();
  }

  ngOnDestroy(): void {
    this.shortcuts.stop();
    this.playShortcuts.stop();
  }

  private static menu(id: string, label: string, source: Pick<BarMenu, 'items'>): BarMenu {
    return { id, label, items: () => source.items() };
  }
}

