import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AssetExplorerWindow } from 'src/editor/shell/window/window';

@Component({ template: '' })
class Content {}

describe('AssetExplorerWindow', () => {
  it('says what each of its buttons does', () => {
    const fixture = TestBed.createComponent(AssetExplorerWindow);
    fixture.componentRef.setInput('win', { id: 'w', title: 't', iconName: 'i', footer: '', zIndex: 1, component: Content });
    fixture.detectChanges();
    const buttons = [...fixture.nativeElement.querySelectorAll('.header .click-icon')] as HTMLElement[];
    const titles = () => buttons.map((b) => b.title);
    expect(titles()).toEqual(['Dock in the workspace', 'Open in a window of its own', 'Minimize window', 'Maximize window', 'Close window']);
    buttons[3].click();
    fixture.detectChanges();
    expect(titles()).toEqual(['Dock in the workspace', 'Open in a window of its own', 'Minimize window', 'Restore window', 'Close window']);
  });
});
