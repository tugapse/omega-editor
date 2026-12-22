import { TestBed } from '@angular/core/testing';
import { EditorHostService } from '@editor/core/editor-host.service';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { testProviders } from '../../../testing/test-providers';
import { PanelsService } from 'src/editor/shell/editor-main-menu/panels.service';

describe('PanelsService', () => {
  let panels: PanelsService;
  let workspace: EditorSettingsService['settings']['workspace'];

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    const settings = TestBed.inject(EditorSettingsService);
    spyOn(settings, 'saveSettings');
    settings.settings.workspace = { ...settings.settings.workspace, showLeftpanel: true, showRightpanel: true, showFooter: true, inspectorFloating: false };
    workspace = settings.settings.workspace;
    panels = TestBed.inject(PanelsService);
  });

  it('hides a panel and shows it again', () => {
    panels.toggle('showFooter');
    expect([panels.isShown('showFooter'), workspace.showFooter]).toEqual([false, false]);
    panels.toggle('showFooter');
    expect(panels.isShown('showFooter')).toBeTrue();
  });

  it('brings the panel asked for when the viewport was alone', () => {
    const host = {
      playing: false, isPaused: false, isFullScreen: true, saveSceneToApi: async () => undefined,
      toggleFullscreen: () => { host.isFullScreen = !host.isFullScreen; },
    };
    TestBed.inject(EditorHostService).host = host;
    expect(panels.isShown('showLeftpanel')).toBeFalse();
    panels.toggle('showLeftpanel');
    expect(host.isFullScreen).toBeFalse();
    expect(panels.isShown('showLeftpanel')).toBeTrue();
  });

  it('docks the inspector that is in a window', () => {
    panels.toggle('inspectorFloating');
    expect(panels.isShown('showRightpanel')).toBeFalse();
    panels.toggle('showRightpanel');
    expect(panels.isShown('showRightpanel')).toBeTrue();
    expect(panels.isShown('inspectorFloating')).toBeFalse();
  });
});
