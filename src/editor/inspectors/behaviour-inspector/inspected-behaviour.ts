import { InjectionToken } from '@angular/core';

/** What a behaviour's inspector shows, for the inspectors nested in it. */
export interface InspectedBehaviour {
  readonly behaviour: unknown;
}

/** Provided by the behaviour inspector: the behaviour its nested inspectors belong to. */
export const INSPECTED_BEHAVIOUR = new InjectionToken<InspectedBehaviour>('INSPECTED_BEHAVIOUR');
