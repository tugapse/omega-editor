import { ProjectTemplate } from '../../api/models/omega-api.models';

/** Templates of one category, in the API's order. */
export interface TemplateGroup {
  category: 'template' | 'example';
  templates: ProjectTemplate[];
}

/** Sorts templates into starting points and examples. */
export class TemplateGroups {
  /**
   * The groups that have templates, starting points first.
   * @param templates What the API lists; one without a category (an older API) is a starting point.
   */
  static of(templates: readonly ProjectTemplate[]): TemplateGroup[] {
    const isExample = (t: ProjectTemplate) => t.category === 'example';
    const groups: TemplateGroup[] = [
      { category: 'template', templates: templates.filter((t) => !isExample(t)) },
      { category: 'example', templates: templates.filter(isExample) },
    ];
    return groups.filter((g) => g.templates.length);
  }
}
