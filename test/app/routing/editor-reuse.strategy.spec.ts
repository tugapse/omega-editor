import { Component, OnDestroy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CODE_ROUTE, EDITOR_ROUTE, EditorReuseStrategy } from 'src/app/routing/editor-reuse.strategy';

let made = 0;
let gone = 0;
let parked = 0;

@Component({ template: 'editor' })
class FakeEditor implements OnDestroy {
  readonly nth = ++made;
  onParked(): void { parked++; }
  ngOnDestroy(): void { gone++; }
}

@Component({ template: 'other' })
class Other {}

describe('EditorReuseStrategy', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    made = gone = parked = 0;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: EDITOR_ROUTE, component: FakeEditor }, { path: CODE_ROUTE, component: Other }, { path: 'home', component: Other }]),
        { provide: RouteReuseStrategy, useExisting: EditorReuseStrategy },
      ],
    });
    harness = await RouterTestingHarness.create('/editor/p/s');
  });

  it('brings back the same editor after the code editor', async () => {
    await harness.navigateByUrl('/code/p?scene=s');
    expect([gone, parked, TestBed.inject(EditorReuseStrategy).sceneOf('p')]).toEqual([0, 1, 's']);
    await harness.navigateByUrl('/editor/p/s');
    expect([made, gone]).toEqual([1, 0]);
    await harness.navigateByUrl('/home');
    expect(gone).toBe(1);
  });

  it('destroys the parked editor when the user goes elsewhere', async () => {
    await harness.navigateByUrl('/code/p');
    await harness.navigateByUrl('/home');
    expect(gone).toBe(1);
    await harness.navigateByUrl('/editor/p/s');
    expect(made).toBe(2);
  });

  it('does not keep the editor for another project', async () => {
    await harness.navigateByUrl('/code/q');
    expect(gone).toBe(1);
  });
});
