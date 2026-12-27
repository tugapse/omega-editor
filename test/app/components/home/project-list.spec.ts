import { ProjectResponse } from 'src/app/api/models/omega-api.models';
import { ProjectNames } from 'src/app/components/home/project-names';
import { ProjectCard } from 'src/app/components/home/project-card';
import { ProjectList } from 'src/app/components/home/project-list';

/**
 * Creates a mock ProjectResponse object for testing purposes.
 * @param {string} id - The unique identifier for the project.
 * @param {string} name - The display name of the project.
 * @param {string} updatedAt - The timestamp of the last update.
 * @param {string} [createdAt=updatedAt] - The timestamp of creation.
 * @param {string | null} [description=null] - A brief description of the project.
 * @returns {ProjectResponse} A fully constructed ProjectResponse object.
 */
function project(id: string, name: string, updatedAt: string, createdAt = updatedAt, description: string | null = null): ProjectResponse {
  return { id, name, slug: id, ownerId: 'u', description, status: 'active', settings: { environment: 'development', version: '1.0.0' }, createdAt, updatedAt };
}

/**
 * @description Test suite for ProjectList.
 */
describe('ProjectList', () => {
  const a = project('a', 'Alpha', '2026-11-01T10:00:00Z', '2026-10-01T00:00:00Z', 'space shooter');
  const b = project('b', 'beta', '2026-11-20T10:00:00Z', '2026-09-01T00:00:00Z');
  const c = project('c', 'Gamma', '2026-11-10T10:00:00Z', '2026-11-05T00:00:00Z');

  /**
   * @description Tests sorting logic based on different criteria (recent, name, created) and checks project continuation logic.
   */
  it('sorts by last activity, counting when a project was opened', () => {
    const opened = { ...a, lastOpenedAt: '2026-11-29T00:00:00Z', lastSceneId: 's1', lastSceneName: 'Main.scene' };
    expect(ProjectList.sort([opened, b, c], 'recent').map((p) => p.id)).toEqual(['a', 'b', 'c']);
    expect(ProjectList.lastActivity(b)).toBe(b.updatedAt);
    expect(ProjectList.sort([c, b, a], 'name').map((p) => p.id)).toEqual(['a', 'b', 'c']);
    expect(ProjectList.sort([a, b, c], 'created').map((p) => p.id)).toEqual(['c', 'a', 'b']);
    expect(ProjectList.toContinue([opened, b, { ...c, lastOpenedAt: '2026-11-30T00:00:00Z', lastSceneId: 's2', lastSceneName: 'X.scene', status: 'archived' }]).map((p) => p.id)).toEqual(['a']);
  });

  /**
   * @description Tests filtering projects by name and description, including handling of archived status.
   */
  it('filters by name and description, archived only when asked', () => {
    const archived = { ...c, status: 'archived' as const };
    expect(ProjectList.filter([a, b, archived], 'SHOOT').map((p) => p.id)).toEqual(['a']);
    expect(ProjectList.filter([a, b, archived], '  ').length).toBe(2);
    expect(ProjectList.filter([a, b, archived], '', true).length).toBe(3);
  });

  /**
   * @description Tests scene selection logic, project summary generation, and statistical reporting.
   */
  it('picks the scene to open and sums up a project', () => {
    const scenes = [
      { id: 's1', updatedAt: '2026-11-01' },
      { id: 's2', updatedAt: '2026-11-05' },
      { id: 's3', updatedAt: '2026-11-03' },
    ];
    expect(ProjectList.sceneToOpen(a, scenes)?.id).toBe('s2');
    expect(ProjectList.sceneToOpen({ ...a, settings: { ...a.settings, startScene: 's3' } }, scenes)?.id).toBe('s3');
    expect(ProjectList.sceneToOpen({ ...a, lastSceneId: 's1', settings: { ...a.settings, startScene: 's3' } }, scenes)?.id).toBe('s1');
    expect(ProjectList.sceneToOpen(a, [])).toBeNull();
    const fmt = (n: number) => `${n} B`;
    expect(ProjectList.summary(a, fmt)).toBe('');
    expect(ProjectList.summary({ ...a, stats: { sceneCount: 1, assetCount: 3, sizeBytes: 10, missingFiles: false } }, fmt)).toBe('1 scene · 10 B');
    expect(ProjectList.summary({ ...a, stats: { sceneCount: 0, assetCount: 0, sizeBytes: 0, missingFiles: false } }, fmt)).toBe('0 scenes');
  });

  it('plays the start scene, or the first by name', () => {
    const scenes = [{ id: 's1', filename: 'Hole 1.scene' }, { id: 's2', filename: 'Clubhouse.scene' }];
    expect(ProjectList.mainScene({ ...a, lastSceneId: 's1' }, scenes)?.id).toBe('s2');
    expect(ProjectList.mainScene({ ...a, settings: { ...a.settings, startScene: 's1' } }, scenes)?.id).toBe('s1');
    expect(ProjectList.mainScene(a, [])).toBeNull();
  });

  /**
   * @description Tests validation for project names, ensuring they are not empty and do not conflict with existing names.
   */
  it('checks project names', () => {
    expect(ProjectNames.projectError(' ', [a])).toBeTruthy();
    expect(ProjectNames.projectError('alpha', [a])).toContain('already');
    expect(ProjectNames.projectError('alpha', [a], 'a')).toBeNull();
    expect(ProjectNames.projectError('x'.repeat(101), [])).toBeTruthy();
  });

  /**
   * @description Tests scene naming conventions, including file extension addition, display name extraction, and conflict checking.
   */
  it('names scenes', () => {
    expect(ProjectNames.sceneFile('Level 1')).toBe('Level 1.scene');
    expect(ProjectNames.sceneFile('Level 1.scene')).toBe('Level 1.scene');
    expect(ProjectNames.sceneDisplay('Level 1.scene')).toBe('Level 1');
    expect(ProjectNames.sceneError('level 1', ['Level 1.scene'])).toContain('exists');
    expect(ProjectNames.sceneError('a/b', [])).toBeTruthy();
    expect(ProjectNames.sceneError('Level 2', ['Level 1.scene'])).toBeNull();
    expect(ProjectNames.freeCopy('Level 1', ['Level 1', 'level 1 2'])).toBe('Level 1 3');
    expect(ProjectNames.freeCopy('New', [])).toBe('New');
  });

  /**
   * @description Tests the calculation of relative time differences between two timestamps.
   */
  it('says how long ago', () => {
    const now = new Date('2026-11-30T12:00:00Z');
    expect(ProjectCard.relativeTime('2026-11-30T11:59:30Z', now)).toBe('just now');
    expect(ProjectCard.relativeTime('2026-11-30T11:55:00Z', now)).toBe('5 min ago');
    expect(ProjectCard.relativeTime('2026-11-30T09:00:00Z', now)).toBe('3 h ago');
    expect(ProjectCard.relativeTime('2026-11-29T10:00:00Z', now)).toBe('yesterday');
    expect(ProjectCard.relativeTime('2026-11-25T10:00:00Z', now)).toBe('5 days ago');
    expect(ProjectCard.relativeTime(null, now)).toBe('');
  });

  /**
   * @description Tests the generation of initials from a given string, handling empty or complex inputs.
   */
  it('makes initials', () => {
    expect(ProjectCard.initials('Terrain Example')).toBe('TE');
    expect(ProjectCard.initials('test')).toBe('TE');
    expect(ProjectCard.initials('my-cool_game')).toBe('MC');
    expect(ProjectCard.initials('')).toBe('?');
  });
});