// String.prototype.capitalize, used by the inspectors' templates.
/**
 * @description Extends the String prototype to include a capitalize method.
 * This method converts the first character of a string to uppercase.
 */
declare global {
  /**
   * @interface String
   * @description Provides string manipulation methods.
   */
  interface String {
    /**
     * Capitalizes the first letter of the string.
     * @returns {string} The string with the first letter capitalized.
     */
    capitalize(): string;
  }
}

if (!String.prototype.capitalize) {
  /**
   * Capitalizes the first letter of the string instance.
   * @this {string} The string instance to operate on.
   * @returns {string} The string with the first character capitalized.
   */
  String.prototype.capitalize = function (this: string): string {
    return this.charAt(0).toUpperCase() + this.slice(1);
  };
}

export {};