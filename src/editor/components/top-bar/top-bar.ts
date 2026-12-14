import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from "@angular/core";
import { EditorService } from "@editor/services/editor.service";
import { Scene } from "omega-game-engine";
import { Icon } from "src/app/components/icon/icon";

import { Router } from "@angular/router";

import { GizmoMode } from "@editor/behaviours/scene-editor/gizmo-mode.enum";
import { TransformSpace } from "@editor/behaviours/scene-editor/transform-space.enum";
import { EditorStateService } from "@editor/services/editor-state.service";
import { AuthService } from "../../../app/api/services/auth.service";
import { UserService } from "../../../app/api/services/user.service";
import { UserResponse } from "../../../app/api/models/omega-api.models";
import { SceneTreeService } from "@editor/services/scene-tree.service";
import { ThemeSelector } from "../theme-selector/theme-selector";
import { LanguageSelector } from "../language-selector/language-selector";
import { ViewportToolbar } from "../viewport-toolbar/viewport-toolbar";
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.top_bar');

/**
 * @component
 * @description The main toolbar component displayed at the top of the editor interface.
 * It provides global controls such as scene playback, asset management, user authentication,
 * and view configuration.
 */
@Component({
  selector: "editor-top-bar",
  imports: [Icon, ThemeSelector, LanguageSelector, ViewportToolbar],
  templateUrl: "./top-bar.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./top-bar.scss",
})
export class TopBar implements OnInit {
  protected readonly tr = tr;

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

  /** The currently logged-in user's response data. */
  public user: UserResponse | undefined;

  /**
   * @constructor
   * @param editorService Service responsible for managing the editor's core operations.
   * @param editorState Service managing the global state of the editor view.
   * @param authService Service handling user authentication logic.
   * @param userService Service for fetching user-specific data.
   * @param sceneTreeService Service managing the scene hierarchy and selection.
   * @param router Angular Router for navigation.
   */
  constructor(
    private editorService: EditorService,
    public editorState: EditorStateService,
    private authService: AuthService,
    private userService: UserService,
    private sceneTreeService: SceneTreeService,
    private router: Router,
  ) {}

  /**
   * @method ngOnInit
   * @description Lifecycle hook executed after component initialization. It attempts to fetch user details if the user is logged in.
   */
  ngOnInit(): void {
    if (this.isLoggedIn()) {
      this.userService.getMe().subscribe((user) => {
        this.user = user;
      });
    }
  }

  /**
   * @method showAssets
   * @description Changes the central view of the editor to display the asset browser.
   */
  showAssets() {
    this.editorState.setCentralView("assets");
  }

  /**
   * @method isAssetsActive
   * @description Checks if the current central view of the editor is set to "assets".
   * @returns {boolean} True if the assets view is active, false otherwise.
   */
  isAssetsActive() {
    return this.editorState.centralView() === "assets";
  }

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
   * @description Changes the central view of the editor to display the code editor panel.
   */
  onCodeEditor() {
    this.editorState.setCentralView("code");
  }

  /**
   * @method isLoggedIn
   * @description Checks the authentication service to determine if a user is currently logged in.
   * @returns {boolean} True if the user is authenticated, false otherwise.
   */
  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  /**
   * @method onLogout
   * @description Logs the current user out via the authentication service, clears the user state, and redirects to the login page.
   */
  onLogout() {
    this.authService.logout().subscribe(() => {
      this.user = undefined;
      this.router.navigate(["/login"]);
    });
  }

  /**
   * @method inspectCamera
   * @description Emits an event to the scene tree service, selecting the editor's camera entity for inspection.
   */
  inspectCamera() {
    this.sceneTreeService.onEntitySelected.emit(this.editorService.camera);
  }

  /**
   * @method goHome
   * @description Navigates the user to the main home page of the application.
   */
  goHome() {
    this.router.navigate(["/home"]);
  }
}