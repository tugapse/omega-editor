import { Router } from '@angular/router';

/**
 * Asks the editor to play the scene it is opened with. It goes in the state of
 * the navigation, and counts once: a reload, or going back to the page, opens
 * the editor as usual.
 */
export class PlayOnOpen {
  static readonly STATE = { playOnOpen: true } as const;

  /** Whether the navigation that is under way asks for it. The browser keeps the state of a page: the one it brings back does not count. */
  static isAsked(router: Router): boolean {
    const navigation = router.currentNavigation(), isFirst = !router.navigated;
    if (!navigation || isFirst || navigation.trigger !== 'imperative') return false;
    return navigation.extras.state?.['playOnOpen'] === true;
  }
}
