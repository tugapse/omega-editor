import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AssetExplorerWindow } from 'src/editor/shell/window/window';

@Component({ template: '' })
class Content {}

describe('AssetExplorerWindow', () => {
  it('says what each of its buttons does', () => {
    const fixture = TestBed.createComponent(AssetExplorerWindow);
    fixture.componentRef.setInput('childComponentType', Content);
    fixture.detectChanges();
    const buttons = [...fixture.nativeElement.querySelectorAll('.header .click-icon')] as HTMLElement[];
    const titles = () => buttons.map((b) => b.title);
    expect(titles()).toEqual(['Minimize window', 'Maximize window', 'Close window']);
    buttons[1].click();
    fixture.detectChanges();
    expect(titles()).toEqual(['Minimize window', 'Restore window', 'Close window']);
  });
});
