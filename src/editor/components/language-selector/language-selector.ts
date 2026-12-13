import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DropdownItem } from 'src/app/components/dropdown/dropdown';
import { IconDropdown } from 'src/app/components/icon-dropdown/icon-dropdown';
import { availableLocales, chooseLocale, currentLocale } from 'src/i18n/i18n';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.language_selector');

/** The editor's language: picking one keeps it and reloads the page in it. */
@Component({
  selector: 'editor-language-selector',
  imports: [IconDropdown],
  templateUrl: './language-selector.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './language-selector.scss',
})
export class LanguageSelector {
  protected readonly tr = tr;

  protected readonly items: DropdownItem[] = availableLocales().map((l) => ({ key: l.label, value: l.key }));
  protected readonly selectedItem = this.items.find((i) => i.value === currentLocale()) ?? this.items[0];

  onItemSelected(item: DropdownItem): void {
    if (item.value !== currentLocale()) chooseLocale(item.value.toString());
  }
}
