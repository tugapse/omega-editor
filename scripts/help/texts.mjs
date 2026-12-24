/** Puts the editor's own texts in the guide: `{{editor.editor_main_menu.menu.file}}` is the File menu's name. */
import { SOURCE_LANGUAGE, textsOf } from '../lib/lang-files.mjs';

const REFERENCE = /\{\{\s*([\w.]+)\s*\}\}/g;

export class EditorTexts {
  #own;
  #source;
  /** @type {string[]} References to texts the editor does not have. */
  missing = [];

  constructor(language) {
    this.#source = textsOf(SOURCE_LANGUAGE);
    this.#own = language === SOURCE_LANGUAGE ? this.#source : textsOf(language);
  }

  /** A text of the editor; the source language's when it is not translated. */
  get(key) {
    return this.#own[key] ?? this.#source[key];
  }

  /** Replaces the references in a page, each handed to `mark` first. */
  fill(markdown, where, mark = (text) => text) {
    return markdown.replace(REFERENCE, (reference, key) => {
      const text = this.get(key);
      if (text === undefined) {
        this.missing.push(`${where}: the editor has no text "${key}"`);
        return reference;
      }
      return mark(EditorTexts.#asName(text));
    });
  }

  /** A menu item's name, without the dots that say it opens a dialog, nor its shortcut. */
  static #asName(text) {
    return text.replace(/\s*\((?:Ctrl|Shift|Alt|F?\d|Esc)[^)]*\)$/, '').replace(/…$/, '').trim();
  }
}
