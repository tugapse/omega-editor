import { inject, Injectable } from '@angular/core';
import { MenuNode } from '@editor/shell/context-menu/context-menu.model';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorService } from '@editor/core/editor.service';
import { scoped } from '../../../../i18n/i18n';
import { GameBuildLauncher } from '../game-build-launcher';

const tr = scoped('editor.editor_main_menu');

/** Playing the scene, and making a game of the project. */
@Injectable({ providedIn: 'root' })
export class GameMenu {
  private readonly editor = inject(EditorService);
  private readonly host = inject(EditorHostService);
  private readonly builds = inject(GameBuildLauncher);

  items(): MenuNode[] {
    const { playing = false, isPaused = false } = this.host.host ?? {};
    const scene = this.editor.scene;
    return [
      {
        id: 'play', label: tr(isPaused ? 'menu.resume' : 'menu.play'), icon: 'fa-play', shortcut: 'Ctrl+P',
        disabled: !scene || (playing && !isPaused), run: () => this.editor.requestScenePlay(scene),
      },
      { id: 'pause', label: tr('menu.pause'), icon: 'fa-pause', shortcut: 'Ctrl+P', disabled: !playing || isPaused, run: () => this.editor.requestScenePause(scene) },
      { id: 'stop', label: tr('menu.stop'), icon: 'fa-stop', shortcut: 'Ctrl+O', disabled: !playing, run: () => this.editor.requestSceneStop(scene) },
      { id: 'mute', label: tr('menu.mute'), separatorBefore: true, checked: this.editor.gameMuted(), run: () => this.editor.setGameMuted(!this.editor.gameMuted()) },
      { id: 'build', label: tr('menu.build_game'), icon: 'fa-rocket', separatorBefore: true, run: () => this.builds.open() },
    ];
  }
}
