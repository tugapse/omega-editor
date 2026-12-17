import { Injectable } from '@angular/core';

/**
 * @class CookieService
 * @description Provides methods for managing HTTP cookies in the browser environment.
 * This service handles setting, retrieving, and deleting cookies using the document.cookie API.
 * @memberof CookieService
 */
@Injectable({
  providedIn: 'root'
})
export class CookieService {

  /**
   * Set a cookie
   * @param name Cookie name
   * @param value Cookie value
   * @param days Number of days until the cookie expires
   * @returns void
   */
  setCookie(name: string, value: string, days?: number): void {
    let expires = '';
    if (days) {
      const date = new Date();
      date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
      expires = `; expires=${date.toUTCString()}`;
    }
    document.cookie = `${name}=${value || ''}${expires}; path=/`;
  }

  /**
   * Get a cookie value by name
   * @param name Cookie name
   * @returns Cookie value or null if not found
   */
  getCookie(name: string): string | null {
    const nameEQ = `${name}=`;
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }

  /**
   * Delete a cookie by name
   * @param name Cookie name
   * @returns void
   */
  deleteCookie(name: string): void {
    document.cookie = `${name}=; Max-Age=-99999999; path=/`;
  }
}