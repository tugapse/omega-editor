import { FieldSpec } from 'omega-game-engine';
import { hasText, translate } from '../../../i18n/i18n';
import { FieldNames } from './field-names';

/** Looks a key up; undefined when there is no text for it. */
export type TextLookup = (key: string) => string | undefined;

const catalog: TextLookup = (key) => (hasText(key) ? translate(key) : undefined);

/**
 * The texts of an inspector spec. A class of the engine names a `namespace`: its texts are
 * looked up in the catalog `engine.<namespace>` first. A game's scripts have none: their
 * texts are the ones written in the attributes, or the field's name in Title Case.
 */
export class InspectorTexts {
  private readonly prefix: string | null;

  constructor(namespace: string | undefined, private readonly lookup: TextLookup = catalog) {
    this.prefix = namespace ? `engine.${namespace}.` : null;
  }

  label(name: string, field: FieldSpec | undefined): string {
    return this.find(`label.${FieldNames.snake(name)}`) ?? field?.label ?? FieldNames.title(name);
  }

  tooltip(name: string, field: FieldSpec | undefined): string {
    return this.find(`title.${FieldNames.snake(name)}`) ?? field?.tooltip ?? '';
  }

  description(name: string, field: FieldSpec | undefined): string {
    return this.find(`info.${FieldNames.snake(name)}`) ?? field?.description ?? '';
  }

  header(header: string): string {
    return this.find(`title.header_${FieldNames.snake(header)}`) ?? header;
  }

  /** One of an enum's names, as a list shows it. */
  option(name: string): string {
    return this.find(`option.${FieldNames.snake(name)}`) ?? name;
  }

  /** The paragraph under the inspector's title. */
  classDescription(text: string | undefined): string {
    return this.find('info.description') ?? text ?? '';
  }

  private find(key: string): string | undefined {
    return this.prefix ? this.lookup(this.prefix + key) : undefined;
  }
}
