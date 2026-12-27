type Json = unknown;
type Group = Record<string, Json>;

/** Values that name a file: what they show is loaded when an object is made, not when they change. */
const LOADS = /uri|asset|script/i;

const plain = (v: Json): v is Group => !!v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;
const data = (v: Json): boolean =>
  v === null || typeof v !== 'object' || (Array.isArray(v) ? v.every(data) : plain(v) && Object.values(v).every(data));

/**
 * Sets on a live object only what differs between two saved states of it, as
 * an inspector would: the object stays the same, with all it has loaded.
 */
export class LivePatch {
  /**
   * @param live The object, now as `from` says.
   * @returns False when something in it cannot be set this way: it has to be made anew.
   */
  static apply(live: object, from: Json, to: Json): boolean {
    if (!LivePatch.group(from) || !LivePatch.group(to)) return false;
    const target = live as Group;
    for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
      const was = from[key], will = to[key];
      // A colour put in the place of another has another id, and it is the same setting.
      if (key === 'uuid' || LivePatch.same(was, will)) continue;
      if (!(key in from) || !(key in to) || LOADS.test(key)) return false;
      if (!LivePatch.set(target, key, was, will)) return false;
    }
    return true;
  }

  static same(a: Json, b: Json): boolean {
    return a === b || JSON.stringify(a) === JSON.stringify(b);
  }

  private static set(target: Group, key: string, was: Json, will: Json): boolean {
    const now = target[key];
    if (typeof was !== 'object' || was === null) {
      // What is saved has to be what is there: a renamed or computed value cannot be set.
      if (now !== was || (typeof will === 'object' && will !== null) || typeof will !== typeof was) return false;
      if (typeof was === 'string' && /:\/\//.test(`${was}${String(will)}`)) return false;
      target[key] = will;
      return target[key] === will;
    }
    if (!now || typeof now !== 'object') return false;
    if ((Array.isArray(now) || plain(now)) && data(now) && LivePatch.same(now, was) && data(will)) {
      if (LOADS.test(JSON.stringify(will) + JSON.stringify(was))) return false;
      target[key] = structuredClone(will);
      return true;
    }
    return LivePatch.apply(now, was, will);
  }

  private static group(v: Json): v is Group {
    return !!v && typeof v === 'object';
  }
}
