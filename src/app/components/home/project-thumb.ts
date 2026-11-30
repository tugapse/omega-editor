import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ProjectResponse } from '../../api/models/omega-api.models';
import { projectHue, projectInitials } from './home-utils';

/**
 * A project's picture: its initials on a colour of its own (stable per
 * project) until scenes have thumbnails.
 */
@Component({
  selector: 'app-project-thumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'size()' },
  template: `<div class="thumb" [style.--hue]="hue()" aria-hidden="true"><span>{{ initials() }}</span></div>`,
  styles: `
    :host {
      display: block;
    }
    .thumb {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background:
        radial-gradient(circle at 75% 20%, hsla(var(--hue), 80%, 70%, 0.35), transparent 55%),
        linear-gradient(135deg, hsl(var(--hue), 45%, 26%), hsl(calc(var(--hue) + 40), 50%, 14%));
    }
    .thumb::after {
      content: '';
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
      background-size: 24px 24px;
      mask-image: linear-gradient(to top, black, transparent 70%);
    }
    span {
      position: relative;
      z-index: 1;
      font-size: 30px;
      font-weight: 700;
      letter-spacing: 1px;
      color: hsla(var(--hue), 90%, 92%, 0.92);
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
    }
    :host(.small) .thumb {
      width: 64px;
      aspect-ratio: 4 / 3;
    }
    :host(.small) span {
      font-size: 16px;
    }
    :host(.tiny) .thumb {
      width: 32px;
      aspect-ratio: 1;
      border-radius: 4px;
    }
    :host(.tiny) .thumb::after {
      display: none;
    }
    :host(.tiny) span {
      font-size: 12px;
      letter-spacing: 0;
    }
  `,
})
export class ProjectThumb {
  readonly project = input.required<ProjectResponse>();
  readonly size = input<'normal' | 'small' | 'tiny'>('normal');
  readonly hue = computed(() => projectHue(this.project().id));
  readonly initials = computed(() => projectInitials(this.project().name));
}
