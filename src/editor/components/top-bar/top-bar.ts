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

@Component({
  selector: "editor-top-bar",
  imports: [Icon, ThemeSelector, LanguageSelector, ViewportToolbar],
  templateUrl: "./top-bar.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./top-bar.scss",
})
export class TopBar implements OnInit {
  protected readonly tr = tr;

  @Input() scene!: Scene;
  @Input() isEditorPaused!: boolean;
  /** The viewport fills the editor (the panels are hidden). */
  @Input() fullscreen = false;
  @Output() toggleFullscreen = new EventEmitter();

  public user: UserResponse | undefined;

  constructor(
    private editorService: EditorService,
    public editorState: EditorStateService,
    private authService: AuthService,
    private userService: UserService,
    private sceneTreeService: SceneTreeService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.isLoggedIn()) {
      this.userService.getMe().subscribe((user) => {
        this.user = user;
      });
    }
  }

  showAssets() {
    this.editorState.setCentralView("assets");
  }

  isAssetsActive() {
    return this.editorState.centralView() === "assets";
  }

  onPlay() {
    this.editorService.requestScenePlay(this.scene);
  }

  onPause() {
    this.editorService.requestScenePause(this.scene);
  }

  onStop() {
    this.editorService.requestSceneStop(this.scene);
  }

  onCodeEditor() {
    this.editorState.setCentralView("code");
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  onLogout() {
    this.authService.logout().subscribe(() => {
      this.user = undefined;
      this.router.navigate(["/login"]);
    });
  }

  inspectCamera() {
    this.sceneTreeService.onEntitySelected.emit(this.editorService.camera);
  }

  goHome() {
    this.router.navigate(["/home"]);
  }
}
