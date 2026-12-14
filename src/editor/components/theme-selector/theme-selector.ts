import { Component, DOCUMENT, Inject, ChangeDetectionStrategy } from '@angular/core';
import { DropdownItem } from 'src/app/components/dropdown/dropdown';
import { IconDropdown } from 'src/app/components/icon-dropdown/icon-dropdown';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.theme_selector');

/**
 * @component
 * @description Selects and applies a theme to the editor interface.
 * This component manages the available themes, handles user selection,
 * and persists the chosen theme in local storage.
 */
@Component({
  selector: 'editor-theme-selector',
  imports: [IconDropdown],
  templateUrl: './theme-selector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './theme-selector.scss',
})
export class ThemeSelector {
  /**
   * @property {string} tr - Translation function scoped for theme selector strings.
   */
  protected readonly tr = tr;

  /**
   * @property {DropdownItem[]} items - Array of available theme items for the dropdown.
   */
  protected items: DropdownItem[] = [];
  /**
   * @property {DropdownItem} selectedItem - The currently selected theme item.
   */
  protected selectedItem!: DropdownItem;
  /**
   * @property {Array<{code: string, title: string, descri: string}>} data - Static configuration data for all available themes.
   */
  protected data = [
    {
      code: '',
      title: tr('theme_selector.default'),
      descri: tr('theme_selector.default_desc'),
    },
    {
      code: 'theme-dark-classic',
      title: tr('theme_selector.classic_dark'),
      descri:
        tr('theme_selector.classic_dark_desc'),
    },
    {
      code: 'theme-arctic-night',
      title: tr('theme_selector.arctic_night'),
      descri:
        tr('theme_selector.arctic_night_desc'),
    },
    {
      code: 'theme-arctic-light',
      title: tr('theme_selector.arctic_light'),
      descri: 'fesfsdf',
    },
    {
      code: 'theme-twilight-coral',
      title: tr('theme_selector.twilight_coral'),
      descri:
        tr('theme_selector.twilight_coral_desc'),
    },
    {
      code: 'theme-autumn-rust',
      title: tr('theme_selector.autumn_rust'),
      descri:
        tr('theme_selector.autumn_rust_desc'),
    },
    {
      code: 'theme-cyber-pulse',
      title: tr('theme_selector.cyber_pulse'),
      descri:
        tr('theme_selector.cyber_pulse_desc'),
    },
  ];

  /**
   * Applies the specified theme class to the document body.
   * @param {string} newThemeClass - The CSS class name representing the theme to apply.
   */
  setTheme(newThemeClass: string) {
    this.document.body.className = newThemeClass;
  }

  /**
   * Handles the selection event from the dropdown.
   * Applies the theme, updates the internal state, and saves the selection to local storage.
   * @param {DropdownItem} $event - The selected dropdown item containing theme information.
   */
  onItemSetected($event: DropdownItem) {
    this.setTheme($event.value.toString());
    this.selectedItem = $event;
    localStorage.setItem('omg_theme', this.selectedItem.value.toString());
  }

  /**
   * Constructs the ThemeSelector component.
   * Initializes the list of available items and attempts to load the previously saved theme from local storage.
   * @param {Document} document - The global Document object injected by Angular.
   */
  constructor(@Inject(DOCUMENT) private document: Document) {
    this.items = this.data.map((a) => ({ key: a.title, value: a.code }));
    const savedTheme = localStorage.getItem('omg_theme') || '';
    this.selectedItem = this.items.find((i) => i.value == savedTheme)!;
    this.setTheme(this.selectedItem.value.toString());
  }
}