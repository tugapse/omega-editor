import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { GameBuildResult } from 'src/game-build/game-build.service';
import { scoped } from '../../../../../i18n/i18n';
import { AssetFormat } from '@editor/components/asset-explorer/asset-format';

const tr = scoped('app.home.project_dialogs.build_dialog.build_result');

/** What came out of a build: its size, what to look at, and what was left out. */
@Component({
  selector: 'app-build-result',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p><i class="fa-solid fa-circle-check"></i> {{ tr('status.built', { file: fileName(), size: formatBytes(result().zip.size), files: result().files }) }}</p>
    <p class="muted">{{ tr('info.how_to_publish') }}</p>
    @if (result().warnings.length) {
      <div class="field warnings">
        <span><i class="fa-solid fa-triangle-exclamation"></i> {{ tr('title.warnings') }}</span>
        <ul>
          @for (w of result().warnings; track $index) {
            <li>{{ w }}</li>
          }
        </ul>
      </div>
    }
    @if (result().unused.length) {
      <details class="field">
        <summary>{{ tr('label.left_out', { count: result().unused.length }) }}</summary>
        <small class="muted">{{ tr('info.left_out') }}</small>
        <ul class="list">
          @for (path of result().unused; track path) {
            <li class="path" [title]="path">{{ path }}</li>
          }
        </ul>
      </details>
    }
  `,
  styleUrls: ['../home-dialogs.scss', './build-dialog.scss'],
})
export class BuildResult {
  protected readonly tr = tr;
  protected readonly formatBytes = AssetFormat.bytes;

  readonly result = input.required<GameBuildResult>();
  readonly fileName = input.required<string>();
}
