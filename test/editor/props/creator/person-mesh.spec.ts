import { VERTEX_BYTES } from '@editor/props/format/prop-vertices';
import { PERSON_HEIGHT, PersonMesh } from '@editor/props/creator/preview/person-mesh';

describe('The person beside a prop', () => {
  const { vertices, indices } = PersonMesh.make(), stride = VERTEX_BYTES / 4;

  it('stands on the ground, as tall as it says', () => {
    let low = Infinity, high = -Infinity;
    for (let i = 1; i < vertices.length; i += stride) { low = Math.min(low, vertices[i]); high = Math.max(high, vertices[i]); }
    expect(low).toBeCloseTo(0, 1);
    expect(high).toBeCloseTo(PERSON_HEIGHT, 2);
  });

  it('is a whole mesh the wind does not move', () => {
    expect(indices.length % 3).toBe(0);
    expect(indices.every((i) => i < vertices.length / stride)).toBeTrue();
    for (let i = 0; i < vertices.length; i += stride) expect(vertices[i + 9]).toBe(0);
  });
});
