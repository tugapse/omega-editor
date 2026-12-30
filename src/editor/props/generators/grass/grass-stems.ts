import { GrassHeadKind, GrassHeads, NO_HEADS } from '../../prop-types';

const USUAL: Record<Exclude<GrassHeadKind, 'none'>, Omit<GrassHeads, 'kind'>> = {
  ears: { count: 3, size: 0.12, color: '#a08c58' },
  flowers: { count: 4, size: 0.042, color: '#f4f1e6' },
  clover: { count: 24, size: 0.048, color: '#5d8a34' },
};

/** What stems start with when a grass is given them. */
export class GrassStems {
  static of(kind: GrassHeadKind): GrassHeads {
    return kind === 'none' ? { ...NO_HEADS } : { kind, ...USUAL[kind] };
  }
}
