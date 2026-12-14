import { Injectable } from "@angular/core";
import { EditorSettings } from "@editor/interfaces/editor-settings";
import { BehaviorSubject } from "rxjs";

/**
 * @description Manages the application's editor settings, persisting them to localStorage.
 * It provides a reactive stream (BehaviorSubject) for components to subscribe to changes.
 * @injectable
 */
@Injectable({ providedIn: "root" })
export class EditorSettingsService {
  /** The key used to store and retrieve settings from localStorage. */
  readonly storageKey = "omg_settings";

  /** The internal state object holding the current editor settings. */
  private _settings: EditorSettings = new EditorSettings();

  /**
   * Gets the current, immutable settings object.
   * @returns {EditorSettings} The current editor settings.
   */
  public get settings(): EditorSettings {
    return this._settings;
  }

  /**
   * A BehaviorSubject that emits the current editor settings whenever they change.
   * Components should subscribe to this to react to updates.
   * @type {BehaviorSubject<EditorSettings>}
   */
  public onSettingsChanged: BehaviorSubject<EditorSettings>;

  /**
   * Initializes the service. It attempts to load settings from localStorage;
   * if none are found, it initializes default settings and saves them.
   */
  constructor() {
    const item = localStorage.getItem(this.storageKey);

    if (item) {
      this._settings.fromJson(JSON.parse(item));
    } else {
      this.saveSettings();
    }
    this.onSettingsChanged = new BehaviorSubject<EditorSettings>(
      this._settings,
    );
  }

  /**
   * Persists the current settings to localStorage and notifies all subscribers
   * via the onSettingsChanged stream.
   */
  public apply() {
    this.saveSettings();
    this.onSettingsChanged.next(this._settings);
  }

  /**
   * Saves the current state of the settings object to the browser's localStorage.
   */
  public saveSettings() {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this._settings.toJsonObject()),
    );
  }
}