import { Router } from '@angular/router';
import { PlayOnOpen } from 'src/app/routing/play-on-open';

describe('PlayOnOpen', () => {
  const router = (navigated: boolean, trigger: string, state?: object) =>
    ({ navigated, currentNavigation: () => ({ trigger, extras: { state } }) }) as unknown as Router;

  it('is asked by the Play button only', () => {
    expect(PlayOnOpen.isAsked(router(true, 'imperative', PlayOnOpen.STATE))).toBeTrue();
    expect(PlayOnOpen.isAsked(router(true, 'imperative'))).toBeFalse();
  });

  it('does not count again when the page is reloaded or gone back to', () => {
    expect(PlayOnOpen.isAsked(router(false, 'imperative', PlayOnOpen.STATE))).toBeFalse();
    expect(PlayOnOpen.isAsked(router(true, 'popstate', PlayOnOpen.STATE))).toBeFalse();
  });
});
