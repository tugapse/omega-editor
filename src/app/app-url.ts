/** Addresses inside the app, against the page's base. */
export class AppUrl {
  /**
   * Calculates the absolute URL for a given path relative to the document's base URI.
   *
   * @param path The relative path to resolve.
   * @returns The fully qualified absolute URL string.
   */
  static to(path: string): string {
    return new URL(path.replace(/^\/+/, ''), document.baseURI).href;
  }
}

