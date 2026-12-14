import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DropdownItem } from 'src/app/components/dropdown/dropdown';
import { IconDropdown } from 'src/app/components/icon-dropdown/icon-dropdown';
import { availableLocales, chooseLocale, currentLocale } from 'src/i18n/i18n';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.language_selector');

/**
 * The editor's language selector component.
 * This component allows the user to change the language of the editor interface.
 * Selecting a new language triggers a page reload with the chosen locale.
 */
@Component({
  selector: 'editor-language-selector',
  imports: [IconDropdown],
  templateUrl: './language-selector.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './language-selector.scss',
})
export class LanguageSelector {
  /** Translation scope for the language selector component. */
  protected readonly tr = tr;

  /** Array of available locale items for the dropdown. */
  protected readonly items: DropdownItem[] = availableLocales().map((l) => ({ key: l.label, value: l.key }));
  /** The currently selected locale item, defaulting to the first item if no locale is set. */
  protected readonly selectedItem = this.items.find((i) => i.value === currentLocale()) ?? this.items[0];

  /**
   * Handles the selection of a new language from the dropdown.
   * If the selected item's value differs from the current locale, it changes the locale.
   * @param item The DropdownItem selected by the user.
   */
  onItemSelected(item: DropdownItem): void {
    if (item.value !== currentLocale()) chooseLocale(item.value.toString());
  }
}