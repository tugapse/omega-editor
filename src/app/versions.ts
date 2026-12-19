import { version as editorVersion } from '../../package.json';
import { version as engineVersion } from 'omega-game-engine/package.json';

/** The versions this build was made with, from the packages themselves. */
export const VERSIONS = { editor: editorVersion, engine: engineVersion } as const;
