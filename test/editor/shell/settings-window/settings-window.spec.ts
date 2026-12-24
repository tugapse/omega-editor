import { TestBed } from '@angular/core/testing';
import { EngineQualityService } from '@editor/quality/engine-quality.service';
import { WindowService } from '@editor/shell/window/window.service';
import { SettingsNavigation } from 'src/editor/shell/settings-window/settings-navigation.service';
import { SettingsWindow } from 'src/editor/shell/settings-window/settings-window';
import { testProviders } from '../../../testing/test-providers';

describe('Settings window', () => {
  let settings: SettingsNavigation;

  beforeEach(() => {
    localStorage.removeItem('omg_workspace_layout');
    TestBed.configureTestingModule({ providers: testProviders });
    settings = TestBed.inject(SettingsNavigation);
  });

  it('is one window, on the page asked for last', () => {
    const fixture = TestBed.createComponent(SettingsWindow);
    const root = fixture.nativeElement as HTMLElement;
    const page = () => {
      fixture.detectChanges();
      return root.querySelector('.page')!.firstElementChild!.localName;
    };
    settings.open();
    expect(page()).toBe('editor-viewport-camera-section');
    settings.open('project');
    expect(page()).toBe('editor-project-settings-window');
    settings.open('projectSound');
    expect(page()).toBe('editor-project-sound-window');
    settings.open('engineQuality');
    expect(page()).toBe('editor-engine-quality-window');
    settings.open();
    expect(page()).withContext('where it was').toBe('editor-engine-quality-window');
    expect(TestBed.inject(WindowService).count).toBe(1);

    root.querySelector<HTMLButtonElement>('nav button')!.click();
    expect(page()).toBe('editor-viewport-camera-section');
    expect(root.querySelectorAll('.field').length).toBeGreaterThan(5);
  });

  it('opens on the quality profiles', () => {
    settings.openQualityProfiles();
    expect(TestBed.inject(EngineQualityService).mode()).toBe('profile');
  });
});
