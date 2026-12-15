import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { DEFAULT_TREE_RECIPE, GeneratorId, TreeRecipe } from '@editor/scene/props/prop-types';
import { SourcePanel } from './source-panel/source-panel';
import { TreePanel } from './tree-panel/tree-panel';

/** The Prop Creator's use of the panels, without its state and preview. */
@Component({
  imports: [TreePanel, SourcePanel],
  template: `
    <editor-prop-source-panel category="tree" generator="tree" (changed)="generators.push($event)"></editor-prop-source-panel>
    <editor-prop-tree-panel [recipe]="recipe()" (changed)="patch($event)"></editor-prop-tree-panel>
  `,
})
class Host {
  readonly recipe = signal<TreeRecipe>(structuredClone(DEFAULT_TREE_RECIPE));
  readonly generators: GeneratorId[] = [];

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
});
