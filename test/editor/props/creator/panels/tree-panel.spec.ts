import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
import { TreeRecipe } from '@editor/props/prop-types';
import { TreePanel } from 'src/editor/props/creator/panels/tree-panel/tree-panel';

@Component({
  imports: [TreePanel],
  template: `<editor-prop-tree-panel [recipe]="recipe()" [canGoBack]="back()" (changed)="recipe.set(merge($event))" (started)="recipe.set($event)" (back)="returned = true" (another)="grown = true"></editor-prop-tree-panel>`,
})
class Host {
  readonly recipe = signal<TreeRecipe>(structuredClone(TREE_PRESETS[0].recipe));
  readonly back = signal(false);
  returned = false;
  grown = false;
  merge(p: Partial<TreeRecipe>): TreeRecipe {
    return { ...this.recipe(), ...p };
  }
}

describe('The simple panel of a tree', () => {
  const open = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { fixture, host: fixture.componentInstance, root, kinds: () => [...root.querySelectorAll<HTMLButtonElement>('.kind')] };
  };

  it('offers every species with its picture, and starts from the one clicked', () => {
    const { fixture, host, kinds } = open();
    expect(kinds().map((k) => k.querySelector('img')!.src.split('/').pop())).toEqual(TREE_PRESETS.map((p) => `${p.id}.webp`));
    const palm = TREE_PRESETS.findIndex((p) => p.id === 'palm');
    kinds()[palm].click();
    fixture.detectChanges();
    expect(host.recipe()).toEqual(TREE_PRESETS[palm].recipe);
    expect(host.recipe()).not.toBe(TREE_PRESETS[palm].recipe);
    expect(kinds().map((k) => k.classList.contains('on')).indexOf(true)).toBe(palm);
  });

  it('shows leaves and crown only where there are some', () => {
    const { fixture, host, root } = open();
    const sliders = () => root.querySelectorAll('input[type=range]').length;
    expect(sliders()).toBe(4);
    host.recipe.set(structuredClone(TREE_PRESETS.find((p) => p.id === 'palm')!.recipe));
    fixture.detectChanges();
    expect(sliders()).toBe(2);
    host.recipe.set(structuredClone(TREE_PRESETS.find((p) => p.id === 'dead')!.recipe));
    fixture.detectChanges();
    expect(root.querySelectorAll('input[type=color]').length).toBe(2);
  });

  it('grows another, and offers the way back only when there is one', () => {
    const { fixture, host, root } = open();
    root.querySelector<HTMLButtonElement>('.another')!.click();
    expect(host.grown).toBeTrue();
    expect(root.querySelector('.back')).toBeNull();
    host.back.set(true);
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.back')!.click();
    expect(host.returned).toBeTrue();
  });
});
