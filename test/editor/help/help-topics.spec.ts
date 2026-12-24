import { Component } from '@angular/core';
import { helpPageAt, helpPageOf } from 'src/editor/help/help-topics';
import { SettingsWindow } from 'src/editor/shell/settings-window/settings-window';

@Component({ selector: 'test-nowhere', template: '' })
class Nowhere {}

describe('help topics', () => {
  const inside = (html: string) => {
    const host = document.createElement('div');
    host.innerHTML = html;
    return host.querySelector('.here');
  };

  it('finds the innermost part of the editor that has a page', () => {
    expect(helpPageAt(inside('<editor-inpector><p class="here"></p></editor-inpector>'))).toBe('scene/inspector');
    expect(helpPageAt(inside('<editor-inpector><editor-physics-inspector><i class="here"></i></editor-physics-inspector></editor-inpector>')))
      .toBe('scene/physics');
  });

  it('has none for what no page is about', () => {
    expect(helpPageAt(inside('<p class="here"></p>'))).toBeUndefined();
    expect(helpPageAt(null)).toBeUndefined();
  });

  it('knows a window by what it shows', () => {
    expect(helpPageOf(SettingsWindow)).toBe('workspace/settings');
    expect(helpPageOf(Nowhere)).toBeUndefined();
  });
});
