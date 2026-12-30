import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { API_URL } from 'src/app/api/api-url.token';
import { DEFAULT_TREE_RECIPE, GeneratorId, PropMaterial, TreeRecipe } from '@editor/props/prop-types';
import { TreeGenerator } from '@editor/props/generators/tree-generator';
import { SourcePanel } from 'src/editor/props/creator/panels/source-panel/source-panel';
import { TexturesPanel } from 'src/editor/props/creator/panels/textures-panel/textures-panel';
import { TreeDetails } from 'src/editor/props/creator/panels/tree-panel/tree-details/tree-details';

/** The Prop Creator's use of the panels, without its state and preview. */
@Component({
  imports: [TreeDetails, SourcePanel, TexturesPanel],
  template: `
    <editor-prop-source-panel category="tree" generator="tree" (changed)="generators.push($event)"></editor-prop-source-panel>
    <editor-prop-tree-details [recipe]="recipe()" (changed)="patch($event)"></editor-prop-tree-details>
    <editor-prop-textures-panel [material]="material()" [parts]="parts" (changed)="material.set($event)"></editor-prop-textures-panel>
  `,
})
class Host {
  readonly recipe = signal<TreeRecipe>(structuredClone(DEFAULT_TREE_RECIPE));
  readonly generators: GeneratorId[] = [];
  // The bark repeats by the recipe; a part that repeats by itself has a slider.
  readonly parts = new TreeGenerator().parts(DEFAULT_TREE_RECIPE).map((p) => (p.id === 'bark' ? { ...p, repeat: 'both' as const } : p));
  readonly material = signal<PropMaterial>({ size: 512, parts: { bark: { normal: 'asset://n', strength: 1, flipGreen: false } } });

  patch(p: Partial<TreeRecipe>): void {
    this.recipe.set({ ...this.recipe(), ...p });
  }
}

/** What the browser does when a control is used: input while moving, change when let go; both bubble. */
function use(control: HTMLInputElement | HTMLSelectElement, value: string): void {
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
  control.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Prop Creator panels and native change events', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_URL, useValue: '/api' }],
  }));

  it('keeps the trunk when a slider is let go', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const slider: HTMLInputElement = fixture.nativeElement.querySelector('editor-prop-tree-node-editor input[type=range]');
    use(slider, '0.05');
    fixture.detectChanges();
    const trunk = fixture.componentInstance.recipe().nodes[0];
    expect(trunk.kind).toBe('trunk');
    expect(trunk).toEqual(jasmine.objectContaining({ radius: 0.05 }));
  });

  it('sends only generator names from the source list', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    use(fixture.nativeElement.querySelector('editor-prop-source-panel select'), 'model');
    expect(fixture.componentInstance.generators).toEqual(['model']);
  });

  it('changes a part\'s textures without touching the others, and forgets a part left without images', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const panel: HTMLElement = fixture.nativeElement.querySelector('editor-prop-textures-panel');
    const [strength, repeat] = panel.querySelectorAll<HTMLInputElement>('input[type=range]');
    use(strength, '0.5');
    fixture.detectChanges();
    use(repeat, '6');
    fixture.detectChanges();
    expect(fixture.componentInstance.material()).toEqual({
      size: 512, parts: { bark: { normal: 'asset://n', strength: 0.5, flipGreen: false, repeat: 6 } },
    });
    panel.querySelector<HTMLButtonElement>('.slot-clear')!.click();
    expect(fixture.componentInstance.material().parts).toEqual({});
  });
});
