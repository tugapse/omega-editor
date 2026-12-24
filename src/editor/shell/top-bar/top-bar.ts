import {
  Component,
  EventEmitter,
  Input,
  Output,
  ChangeDetectionStrategy,
  inject,
} from "@angular/core";
import { EditorService } from "@editor/core/editor.service";
import { Scene } from "omega-game-engine";
import { Icon } from "src/app/components/icon/icon";

import { CodeNavigation } from "@editor/core/code-navigation.service";
import { EditorExitService } from "@editor/core/editor-exit.service";
import { EditorStateService } from "@editor/core/editor-state.service";
import { ThemeSelector } from "../theme-selector/theme-selector";
import { LanguageSelector } from "../language-selector/language-selector";
import { PanelToggles } from "../panel-toggles/panel-toggles";
import { ViewModeTabs } from "@editor/viewport/toolbar/view-mode-tabs/view-mode-tabs";
import { scoped } from "../../../i18n/i18n";

const tr = scoped("editor.top_bar");

/**
 * @component
 * @description The main toolbar component displayed at the top of the editor interface.
 * From left to right: the menus; Scene | Game and the playback; the code editor, the panels and the preferences.
 */
@Component({
  selector: "editor-top-bar",
  imports: [Icon, ThemeSelector, LanguageSelector, PanelToggles, ViewModeTabs],
  templateUrl: "./top-bar.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./top-bar.scss",
})
export class TopBar {
  protected readonly tr = tr;
  protected readonly exit = inject(EditorExitService);
  private readonly codeNavigation = inject(CodeNavigation);

  /**
   * @input scene The current scene being edited.
   */
  @Input() scene!: Scene;
  /**
   * @input isEditorPaused Flag indicating if the editor is currently paused.
   */
  @Input() isEditorPaused!: boolean;
  /**
   * @input fullscreen Flag indicating if the viewport is in fullscreen mode.
   */
  @Input() fullscreen = false;
  /**
   * @output toggleFullscreen Emits an event when the fullscreen state needs to be toggled.
   */
  @Output() toggleFullscreen = new EventEmitter();

  /**
   * @constructor
   * @param editorService Service responsible for managing the editor's core operations.
   * @param editorState Service managing the global state of the editor view.
   */
  constructor(
    private editorService: EditorService,
    public editorState: EditorStateService,
  ) {}

  /**
   * @method onPlay
   * @description Requests the editor service to start playing the current scene.
   */
  onPlay() {
    this.editorService.requestScenePlay(this.scene);
  }

  /**
   * @method onPause
   * @description Requests the editor service to pause the current scene playback.
   */
  onPause() {
    this.editorService.requestScenePause(this.scene);
  }

  /**
   * @method onStop
   * @description Requests the editor service to stop the current scene playback.
   */
  onStop() {
    this.editorService.requestSceneStop(this.scene);
  }

  /**
   * @method onCodeEditor
   * @description Goes to the project's code editor, on its own page.
   */
  onCodeEditor() {
    this.codeNavigation.open();
  }
}
