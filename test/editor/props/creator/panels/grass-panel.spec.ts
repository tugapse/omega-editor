import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GrassPanel } from '@editor/props/creator/panels/grass-panel/grass-panel';
import { GRASS_STARTS } from '@editor/props/generators/grass/grass-kinds';
import { GrassRecipe } from '@editor/props/prop-types';

@Component({
  imports: [GrassPanel],
  template: `<editor-prop-grass-panel [recipe]="recipe()" [canGoBack]="back()" (changed)="recipe.set(merge($event))" (started)="recipe.set($event)" (back)="returned = true"></editor-prop-grass-panel>`,
})
class Host {
  readonly recipe = signal<GrassRecipe>(structuredClone(GRASS_STARTS[0].recipe));
  readonly back = signal(false);
  returned = false;
  merge(p: Partial<GrassRecipe>): GrassRecipe {
    return { ...this.recipe(), ...p };
  }
}

describe('The simple panel of a grass', () => {
  const open = () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return { fixture, host: fixture.componentInstance, root, kinds: () => [...root.querySelectorAll<HTMLButtonElement>('.kind')] };
  };

  it('offers every kind with its picture, and starts from the one clicked', () => {
    const { fixture, host, kinds } = open();
    expect(kinds().map((k) => k.querySelector('img')!.src.split('/').pop())).toEqual(GRASS_STARTS.map(({ id }) => `grass-${id}.webp`));
    const clover = GRASS_STARTS.findIndex(({ id }) => id === 'clover');
    kinds()[clover].click();
    fixture.detectChanges();
    expect(host.recipe()).toEqual(GRASS_STARTS[clover].recipe);
    expect(host.recipe()).not.toBe(GRASS_STARTS[clover].recipe);
    expect(kinds().map((k) => k.classList.contains('on')).indexOf(true)).toBe(clover);
  });

  it('gives stems their usual size when something is put on them', () => {
    const { fixture, host, root } = open();
    const select = root.querySelector('select')!;
    select.value = 'flowers';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(host.recipe().heads.kind).toBe('flowers');
    expect(host.recipe().heads.count).toBeGreaterThan(0);
  });
});
