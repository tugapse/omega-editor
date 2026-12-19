import { inject, Injectable } from '@angular/core';
import { SceneEntity, TextBehaviour, UiCanvas, UiControl, UiFactory, UiKind, UiProgress, UiText } from 'omega-game-engine';
import { EditorService } from '@editor/core/editor.service';
import { EntityOpsService } from '@editor/scene/entities/entity-ops.service';
import { EntityTree } from '@editor/scene/entities/entity-tree';
import { FrontPlacement } from '@editor/scene/entities/front-placement';
import { SceneTreeMenuService } from '@editor/scene/tree/scene-tree-menu.service';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.ui_kinds');

/** Adds interface elements to the open scene, each one on a canvas. */
@Injectable({ providedIn: 'root' })
export class UiEntitiesService {
  private readonly editor = inject(EditorService);
  private readonly ops = inject(EntityOpsService);
  private readonly selection = inject(SceneTreeMenuService);

  /** Text that stands in the world. */
  static text(gl: WebGL2RenderingContext, name: string): SceneEntity {
    const entity = SceneEntity.instanciate(name), text = new TextBehaviour(gl);
    text.text = name;
    entity.addBehaviour(text);
    return entity;
  }

  /** Adds an empty canvas and selects it. */
  async addCanvas(mode: UiCanvas['mode']): Promise<void> {
    const scene = this.editor.scene;
    if (!scene) return;
    const canvas = this.canvas(mode);
    if (mode === 'world') FrontPlacement.place(canvas, scene, this.editor.camera);
    scene.addEntity(canvas);
    if (mode === 'screen') this.editor.setViewMode('ui');
    await this.added(canvas);
  }

  /**
   * Adds an element where it makes sense: in the given or selected one, beside
   * one that holds nothing, or on the first canvas, made if there is none.
   * @param kind What to add.
   * @param parent Where it was asked for.
   */
  async add(kind: UiKind, parent: SceneEntity | null = null): Promise<void> {
    const scene = this.editor.scene;
    if (!scene) return;
    let under = UiEntitiesService.holder(parent) ?? UiEntitiesService.holder(this.selection.primaryEntity())
      ?? scene.objects.find((e) => e.getBehaviour(UiCanvas)?.mode === 'screen') ?? null;
    const made = under ? null : this.canvas('screen');
    if (made) scene.addEntity((under = made));
    const label = tr(`label.${kind}`), element = UiFactory.addTo(scene, UiFactory.element(kind, this.freeName(label), label), under);
    // One of the world is seen in the Scene view too.
    if (UiCanvas.of(element)?.mode === 'screen' || this.editor.viewMode() === 'game') this.editor.setViewMode('ui');
    await this.added(made ?? element);
    if (made) this.ops.select(element);
  }

  /** What an element can be put in, from an entity: itself, or the first one above it that holds others. */
  static holder(entity: SceneEntity | null | undefined): SceneEntity | null {
    if (!entity || !UiCanvas.of(entity)) return null;
    for (let e: SceneEntity | null | undefined = entity; e; e = e.transform.parent?.parentEntity) {
      if (!e.getBehaviour(UiControl) && !e.getBehaviour(UiText) && !e.getBehaviour(UiProgress)) return e;
    }
    return null;
  }

  private canvas(mode: UiCanvas['mode']): SceneEntity {
    return UiFactory.canvas(this.editor.gl, this.freeName(tr(mode === 'world' ? 'label.canvas_world' : 'label.canvas')), mode);
  }

  private added(root: SceneEntity): Promise<void> {
    return this.ops.added(root, tr('label.history_create', { name: root.name }));
  }

  private freeName(base: string): string {
    return EntityTree.uniqueName((this.editor.scene?.objects ?? []).map((e) => e.name), base);
  }
}
