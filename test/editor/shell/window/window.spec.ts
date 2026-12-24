import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WindowService } from 'src/editor/shell/window/window.service';
import { AssetExplorerWindow } from 'src/editor/shell/window/window';

@Component({ template: '' })
class Content {}

describe('AssetExplorerWindow', () => {
  it('says what each of its buttons does', () => {
    const fixture = TestBed.createComponent(AssetExplorerWindow);
    const windows = TestBed.inject(WindowService);
    const id = windows.open({ title: 't', iconName: 'i', footer: '', component: Content });
    const show = () => fixture.componentRef.setInput('win', windows.find(id));
    show();
    fixture.detectChanges();
    const buttons = [...fixture.nativeElement.querySelectorAll('.header .click-icon')] as HTMLElement[];
    const titles = () => buttons.map((b) => b.title);
    expect(titles()).toEqual(['Dock in the workspace', 'Open in a window of its own', 'Minimize window', 'Maximize window', 'Close window']);
    buttons[3].click();
    show();
    fixture.detectChanges();
    expect(titles()).toEqual(['Dock in the workspace', 'Open in a window of its own', 'Minimize window', 'Restore window', 'Close window']);
  });
});
