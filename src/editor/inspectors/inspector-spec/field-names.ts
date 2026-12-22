/** A field's name for people and for catalog keys. */
export class FieldNames {
  /** `maxSpeed` → "Max Speed", `HPBar` → "HP Bar", `fog_type` → "Fog Type". */
  static title(name: string): string {
    const words = name
      .replace(/_+/g, ' ')
      .replace(/([a-z\d])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .trim();
    return words.replace(/(^|\s)(\S)/g, (_m, space: string, first: string) => space + first.toUpperCase());
  }

  /** `maxSpeed` → `max_speed`, "Render Settings" → `render_settings`: the part of a catalog key. */
  static snake(name: string): string {
    return name
      .replace(/([a-z\d])([A-Z])/g, '$1_$2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
      .toLowerCase()
      .replace(/[^a-z\d]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }
}
