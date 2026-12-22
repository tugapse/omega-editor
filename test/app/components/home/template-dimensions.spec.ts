import { TemplateDimensions } from 'src/app/components/home/template-dimensions';

describe('TemplateDimensions', () => {
  const templates = [
    { id: 'empty', dimension: 'both' as const },
    { id: 'golf' },
    { id: 'jumper', dimension: '2d' as const },
  ];

  it('shows the templates that suit each kind of game; those that do not say are 3D', () => {
    expect(TemplateDimensions.filter(templates, '2d').map((t) => t.id)).toEqual(['empty', 'jumper']);
    expect(TemplateDimensions.filter(templates, '3d').map((t) => t.id)).toEqual(['empty', 'golf']);
  });

  it('suggests 2D only for a 2D template', () => {
    expect(TemplateDimensions.suggested(templates[2])).toBe('2d');
    expect(TemplateDimensions.suggested(templates[0])).toBe('3d');
    expect(TemplateDimensions.suggested(undefined)).toBe('3d');
  });
});
