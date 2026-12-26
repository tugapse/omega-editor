/** Finds what is typed in a search box, whatever the case and the accents: "agua" finds "Água". */
export class SearchText {
  /** A text without case or accents. */
  static plain(text: string): string {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  }

  /** Whether any of the texts has what is searched for. An empty search finds everything. */
  static matches(query: string, ...texts: (string | undefined)[]): boolean {
    const wanted = SearchText.plain(query.trim());
    return !wanted || texts.some((text) => !!text && SearchText.plain(text).includes(wanted));
  }
}
