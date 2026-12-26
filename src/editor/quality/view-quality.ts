import { EngineQuality, PostQuality, QualityOverrides, QualityProfiles } from 'omega-game-engine';

/**
 * What the viewport is drawn with, in order: the profile being edited, the one
 * a playing game uses, or the editor's preview. None of it is saved in scenes.
 */
export class ViewQuality {
  private static preview: QualityOverrides = {};
  private static edited: QualityOverrides | null = null;
  private static plain = false;

  /** Sets the editor's preview. */
  static setPreview(preview: QualityOverrides): void {
    ViewQuality.preview = preview;
    ViewQuality.apply();
  }

  /** Shows a profile while it is edited; null: no longer. */
  static edit(overrides: QualityOverrides | null): void {
    ViewQuality.edited = overrides;
    ViewQuality.apply();
  }

  /** Draws the view without the scene's post-process volumes (the Scene view's switch), or with them again. */
  static hideEffects(hide: boolean): void {
    if (ViewQuality.plain === hide) return;
    ViewQuality.plain = hide;
    ViewQuality.apply();
  }

  /** Whether the editor's preview changes anything. */
  static get previewing(): boolean {
    return Object.keys(ViewQuality.preview).length > 0;
  }

  /** The game stopped: its profiles are gone. */
  static endPlay(): void {
    QualityProfiles.load(null);
    ViewQuality.apply();
  }

  private static apply(): void {
    if (ViewQuality.edited) EngineQuality.host = { ...ViewQuality.edited };
    else if (QualityProfiles.current !== null) QualityProfiles.use(QualityProfiles.current);
    else EngineQuality.host = { ...ViewQuality.preview };
    if (ViewQuality.plain) EngineQuality.host.postEffects = PostQuality.Off;
  }
}
