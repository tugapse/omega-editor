import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { WindowService } from '@editor/shell/window/window.service';
import { Icon } from 'src/app/components/icon/icon';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.window_dock');

/**
 * The minimized windows, as a strip under the workspace: a click brings one back.
 * It has a row of its own in the editor's column, so it covers nothing.
 */
@Component({
  selector: 'editor-window-dock',
  imports: [Icon],
  templateUrl: './window-dock.html',
  styleUrl: './window-dock.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WindowDock {
  protected readonly tr = tr;
  protected readonly windows = inject(WindowService);

  private readonly open = toSignal(this.windows.windows$, { requireSync: true });
  protected readonly minimized = computed(() => this.open().filter((w) => w.isMinimized));
}
