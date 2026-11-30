import { ProjectResponse } from '../../api/models/omega-api.models';
import {
  filterProjects,
  freeCopyName,
  lastActivity,
  projectInitials,
  projectItems,
  projectNameError,
  relativeTime,
  sceneDisplayName,
  sceneFileName,
  sceneNameError,
  sortProjects,
} from './home-utils';

function project(id: string, name: string, updatedAt: string, createdAt = updatedAt, description: string | null = null): ProjectResponse {
  return { id, name, slug: id, ownerId: 'u', description, status: 'active', settings: { environment: 'development', version: '1.0.0' }, createdAt, updatedAt };
}

describe('home-utils', () => {
  const a = project('a', 'Alpha', '2026-11-01T10:00:00Z', '2026-10-01T00:00:00Z', 'space shooter');
  const b = project('b', 'beta', '2026-11-20T10:00:00Z', '2026-09-01T00:00:00Z');
  const c = project('c', 'Gamma', '2026-11-10T10:00:00Z', '2026-11-05T00:00:00Z');

  it('sorts by last activity, counting projects opened here', () => {
    const items = projectItems([a, b, c], [{ projectId: 'a', sceneId: 's', sceneName: 'Main', openedAt: '2026-11-29T00:00:00Z' }]);
    expect(sortProjects(items, 'recent').map((i) => i.project.id)).toEqual(['a', 'b', 'c']);
    expect(lastActivity(items[1])).toBe(b.updatedAt);
    expect(sortProjects(items, 'name').map((i) => i.project.id)).toEqual(['a', 'b', 'c']);
    expect(sortProjects(items, 'created').map((i) => i.project.id)).toEqual(['c', 'a', 'b']);
  });

  it('filters by name and description', () => {
    const items = projectItems([a, b, c], []);
    expect(filterProjects(items, 'SHOOT').map((i) => i.project.id)).toEqual(['a']);
    expect(filterProjects(items, '  ').length).toBe(3);
  });

  it('checks project names', () => {
    expect(projectNameError(' ', [a])).toBeTruthy();
    expect(projectNameError('alpha', [a])).toContain('already');
    expect(projectNameError('alpha', [a], 'a')).toBeNull();
    expect(projectNameError('x'.repeat(101), [])).toBeTruthy();
  });

  it('names scenes', () => {
    expect(sceneFileName('Level 1')).toBe('Level 1.scene');
    expect(sceneFileName('Level 1.scene')).toBe('Level 1.scene');
    expect(sceneDisplayName('Level 1.scene')).toBe('Level 1');
    expect(sceneNameError('level 1', ['Level 1.scene'])).toContain('exists');
    expect(sceneNameError('a/b', [])).toBeTruthy();
    expect(sceneNameError('Level 2', ['Level 1.scene'])).toBeNull();
    expect(freeCopyName('Level 1', ['Level 1', 'level 1 2'])).toBe('Level 1 3');
    expect(freeCopyName('New', [])).toBe('New');
  });

  it('says how long ago', () => {
    const now = new Date('2026-11-30T12:00:00Z');
    expect(relativeTime('2026-11-30T11:59:30Z', now)).toBe('just now');
    expect(relativeTime('2026-11-30T11:55:00Z', now)).toBe('5 min ago');
    expect(relativeTime('2026-11-30T09:00:00Z', now)).toBe('3 h ago');
    expect(relativeTime('2026-11-29T10:00:00Z', now)).toBe('yesterday');
    expect(relativeTime('2026-11-25T10:00:00Z', now)).toBe('5 days ago');
    expect(relativeTime(null, now)).toBe('');
  });

  it('makes initials', () => {
    expect(projectInitials('Terrain Example')).toBe('TE');
    expect(projectInitials('test')).toBe('TE');
    expect(projectInitials('my-cool_game')).toBe('MC');
    expect(projectInitials('')).toBe('?');
  });
});
