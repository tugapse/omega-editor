import { ProjectTemplate } from '../../api/models/omega-api.models';
import type { ProjectDimension } from 'src/runtime/project-settings';

/** Which templates suit a 2D or a 3D project. */
export class TemplateDimensions {
  /** What a template is for; templates that do not say are 3D. */
  static of(template: Pick<ProjectTemplate, 'dimension'>): '2d' | '3d' | 'both' {
    return template.dimension ?? '3d';
  }

  static fits(template: Pick<ProjectTemplate, 'dimension'>, dimension: ProjectDimension): boolean {
    const own = TemplateDimensions.of(template);
    return own === 'both' || own === dimension;
  }

  /** The templates for a dimension, in their order. */
  static filter<T extends Pick<ProjectTemplate, 'dimension'>>(templates: readonly T[], dimension: ProjectDimension): T[] {
    return templates.filter((t) => TemplateDimensions.fits(t, dimension));
  }

  /** The dimension a template picked first suggests: its own, or 3D for one made for both. */
  static suggested(template: Pick<ProjectTemplate, 'dimension'> | undefined): ProjectDimension {
    return template && TemplateDimensions.of(template) === '2d' ? '2d' : '3d';
  }
}
