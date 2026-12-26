import { SearchText } from 'src/editor/shared/search-text';

describe('SearchText', () => {
  it('finds a text whatever its accents and case, typed with them or without', () => {
    for (const query of ['agua', 'ÁGUA', 'Água', ' agua ']) expect(SearchText.matches(query, 'Água')).withContext(query).toBeTrue();
    expect(SearchText.matches('conica', 'Luz 2D cónica')).toBeTrue();
    expect(SearchText.matches('posicao', undefined, 'Muda a posição')).toBeTrue();
  });

  it('an empty search finds everything, and another word nothing', () => {
    expect(SearchText.matches('', 'Água')).toBeTrue();
    expect(SearchText.matches('fogo', 'Água', undefined)).toBeFalse();
  });
});
