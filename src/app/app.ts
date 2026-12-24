import { AfterViewInit, Component, DestroyRef, inject, OnDestroy, ChangeDetectionStrategy } from "@angular/core";

import { EditorService } from "@editor/core/editor.service";

import { RouterModule } from "@angular/router";
import {
  Camera,
  CanvasViewport,
  Scene,
} from "omega-game-engine";
import { ConfirmationModalComponent } from "./components/confirmation-modal/confirmation-modal.component";
import { LoadingOverlayComponent } from "./components/loading/loading.component";
import { HelpKey } from "@editor/help/help-key.service";
import { LoadingService } from "./services/loading.service";
import { OmegaCoreBridgeService } from "./services/omega-core-bridge.service";

/**
 * @component
 * @description The root component of the application, managing the editor lifecycle,
 * scene loading, and rendering setup for the Omega Game Engine integration.
 */
@Component({
  selector: "app-root",
  templateUrl: "./app.html",
  styleUrls: ["./app.scss"],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterModule, ConfirmationModalComponent, LoadingOverlayComponent],
})
export class App implements OnDestroy, AfterViewInit {
  /**
   * @property {LoadingService} loadingService - Service responsible for managing the loading overlay visibility.
   */
  protected loadingService = inject(LoadingService);

  /**
   * @private
   * @property {Scene} scene - The active scene instance managed by the editor.
   */
  private scene!: Scene;

  /**
   * @constructor
   * @param {EditorService} editorService - Service providing access to editor state and events.
   * @param {OmegaCoreBridgeService} omegaCoreBridge - Bridge service for interacting with the core engine.
   */
  constructor(
    private editorService: EditorService,
    private omegaCoreBridge: OmegaCoreBridgeService,
  ) {
    this.omegaCoreBridge.runTestCalculation();
    inject(DestroyRef).onDestroy(inject(HelpKey).listen());

    this.editorService.onSceneLoaded.subscribe(
      this.onEditorLoadScene.bind(this),
    );
  }

  /**
   * @method onEditorLoadScene
   * @description Callback executed when a new scene has been successfully loaded into the editor.
   * @param {Scene} scene - The newly loaded scene object.
   */
  onEditorLoadScene(scene: Scene): any {
    this.scene = scene;
    this.initializeScene(scene);
  }

  /**
   * @method ngOnDestroy
   * @description Lifecycle hook called when the component is destroyed. Ensures the active scene is properly cleaned up.
   */
  ngOnDestroy(): void {
    this.scene?.destroy();
  }
  /**
   * @method ngAfterViewInit
   * @description Lifecycle hook called after the component's view has been initialized. Hides the loading overlay.
   */
  ngAfterViewInit(): void {
    this.loadingService.hide();
  }

  /**
   * @method initializeScene
   * @description Sets up the scene instance and configures necessary engine components like the camera.
   * @param {Scene} scene - The scene to initialize.
   */
  private initializeScene(scene: Scene): any {
    this.scene = scene;
    this.scene.initialize();
    this.setupCamera();
  }

  /**
   * @method setupCamera
   * @description Configures the main camera within the editor environment, enabling editor updates and setting the aspect ratio based on the viewport.
   */
  private setupCamera() {
    if (!Camera.mainCamera) return;
    Camera.mainCamera.updateInEditor = true;
    Camera.mainCamera.update(0);
    Camera.mainCamera.aspectRatio =
      CanvasViewport.rendererWidth / CanvasViewport.rendererHeight;
  }
}