import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ProjectResponse } from '../../api/models/omega-api.models';
import { ProjectService } from '../../api/services/project.service';
import { projectHue, projectInitials } from './home-utils';
import { Picture } from './picture';

/**
 * A project's picture: a scene's thumbnail (taken when it is saved), else
 * its initials on a colour of its own (stable per project).
 * @component
 */
@Component({
  selector: 'app-project-thumb',
  imports: [Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'size()' },
  template: `
    <app-picture class="thumb" [style.--hue]="hue()" aria-hidden="true" [key]="'project:' + project().id" [version]="project().thumbnail?.updatedAt" [fetch]="fetch">
      <span>{{ initials() }}</span>
    </app-picture>
  `,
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
    .thumb ::ng-deep img {
      position: absolute;
      inset: 0;
      z-index: 2;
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
  private projects = inject(ProjectService);
  /**
   * @input project - The project data to display.
   * @type {ProjectResponse}
   */
  readonly project = input.required<ProjectResponse>();
  /**
   * @returns {() => Promise<void>} A function to fetch the project's thumbnail.
   */
  readonly fetch = () => this.projects.getThumbnail(this.project().id);
  /**
   * @input size - The display size of the thumbnail ('normal', 'small', or 'tiny').
   * @type {'normal' | 'small' | 'tiny'}
   */
  readonly size = input<'normal' | 'small' | 'tiny'>('normal');
  /**
   * @computed hue - Computes the hue value based on the project ID.
   * @returns {number} The calculated hue value.
   */
  readonly hue = computed(() => projectHue(this.project().id));
  /**
   * @computed initials - Computes the initials based on the project name.
   * @returns {string} The calculated initials.
   */
  readonly initials = computed(() => projectInitials(this.project().name));
}