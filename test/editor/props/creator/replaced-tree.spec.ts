import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from 'src/app/api/api-url.token';
import { PropCreatorState } from '@editor/props/creator/prop-creator.state';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
import { GRASS_STARTS } from '@editor/props/generators/grass/grass-kinds';
import { PropDefaults } from '@editor/props/prop-defaults';
import { TreeRecipe } from '@editor/props/prop-types';

describe('Another species in the Prop Creator', () => {
  const species = (i: number): TreeRecipe => structuredClone(TREE_PRESETS[i].recipe);
  let state: PropCreatorState;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_URL, useValue: '/api' }, PropCreatorState] });
    state = TestBed.inject(PropCreatorState);
    state.doc.set({ ...PropDefaults.create('tree'), recipe: species(0) });
  });

  it('keeps the tree that had changes, also while looking at others', () => {
    state.updateTree({ height: 7.5 });
    const mine = state.doc()!.recipe;
    state.update({ lod: { levels: 2, distances: [25] } });
    state.start(species(1));
    state.start(species(2));
    expect(state.doc()!.recipe).toEqual(species(2));
    state.bringBack();
    expect(state.doc()!.recipe).toEqual(mine);
    expect(state.doc()!.lod).toEqual({ levels: 2, distances: [25] });
    expect(state.replaced()).toBeNull();
  });

  it('has nothing to bring back when nothing was changed', () => {
    state.start(species(1));
    expect(state.replaced()).toBeNull();
  });

  it('does the same for a grass', () => {
    state.doc.set(PropDefaults.create('grass'));
    state.start(GRASS_STARTS[1].recipe);
    expect(state.replaced()).toBeNull();
    const mine = { ...GRASS_STARTS[1].recipe, height: 0.5 };
    state.doc.update((d) => ({ ...d!, recipe: mine }));
    state.start(GRASS_STARTS[2].recipe);
    expect(state.doc()!.recipe).toEqual(GRASS_STARTS[2].recipe);
    state.bringBack();
    expect(state.doc()!.recipe).toEqual(mine);
  });
});
