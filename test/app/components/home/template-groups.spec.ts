import { ProjectTemplate } from 'src/app/api/models/omega-api.models';
import { TemplateGroups } from 'src/app/components/home/template-groups';

describe('TemplateGroups', () => {
  const template = (id: string, category?: ProjectTemplate['category']): ProjectTemplate => ({ id, name: id, order: 0, category });

  it('puts starting points before examples, each in the order they came', () => {
    const groups = TemplateGroups.of([template('bowling', 'example'), template('empty', 'template'), template('golf', 'example'), template('starter-2d', 'template')]);
    expect(groups.map((g) => [g.category, g.templates.map((t) => t.id)])).toEqual([
      ['template', ['empty', 'starter-2d']],
      ['example', ['bowling', 'golf']],
    ]);
  });

  it('takes templates without a category as starting points, and leaves empty groups out', () => {
    expect(TemplateGroups.of([template('empty')]).map((g) => g.category)).toEqual(['template']);
    expect(TemplateGroups.of([])).toEqual([]);
  });
});
