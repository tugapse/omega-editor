import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from 'src/app/api/api-url.token';
import { PropCreatorState } from '@editor/props/creator/prop-creator.state';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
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
    state.startTree(species(1));
    state.startTree(species(2));
    expect(state.doc()!.recipe).toEqual(species(2));
    state.bringTreeBack();
    expect(state.doc()!.recipe).toEqual(mine);
    expect(state.doc()!.lod).toEqual({ levels: 2, distances: [25] });
    expect(state.replacedTree()).toBeNull();
  });

  it('has nothing to bring back when nothing was changed', () => {
    state.startTree(species(1));
    expect(state.replacedTree()).toBeNull();
  });
});
