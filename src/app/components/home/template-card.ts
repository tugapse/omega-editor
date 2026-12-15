import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ProjectTemplate } from '../../api/models/omega-api.models';
import { ProjectService } from '../../api/services/project.service';
import { Picture } from './picture';

/**
 * @type {Record<string, string>}
 * @description Maps template IDs to their corresponding Font Awesome icon class names.
 */
const TEMPLATE_ICONS: Record<string, string> = { empty: 'fa-file', sample: 'fa-shapes', showcase: 'fa-wand-magic-sparkles' };

/**
 * A template's picture (or icon), name and description, inside a template button.
 * @component
 */
@Component({
  selector: 'app-template-card',
  imports: [Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-picture class="pic" [key]="'template:' + template().id" [version]="template().preview ? 'v1' : null" [fetch]="fetch">
      <i class="fa-solid {{ icon() }}"></i>
    </app-picture>
    <span class="text">
      <strong>{{ template().name }}</strong>
      @if (template().description) {
        <small>{{ template().description }}</small>
      }
    </span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      text-align: left;
    }
    .pic {
      aspect-ratio: 16 / 9;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(160deg, rgba(127, 127, 127, 0.16), rgba(127, 127, 127, 0.04));
    }
    .pic i {
      font-size: 26px;
      color: var(--editor-panel-H-color);
    }
    .text {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 10px 12px 12px;
    }
    small {
      opacity: 0.75;
      line-height: 1.4;
    }
  `,
})
export class TemplateCard {
  /**
   * @private
   * @description Injects the ProjectService to handle API interactions.
   */
  private projects = inject(ProjectService);
  /**
   * @readonly
   * @description The required ProjectTemplate data for this card.
   * @param template The ProjectTemplate object.
   */
  readonly template = input.required<ProjectTemplate>();
  /**
   * @readonly
   * @description Computed property that determines the appropriate icon class based on the template's ID.
   * @returns {string} The CSS class name for the icon.
   */
  readonly icon = computed(() => TEMPLATE_ICONS[this.template().id] ?? 'fa-cube');
  /**
   * @readonly
   * @description Function to fetch the preview image for the given template ID using the injected service.
   * @returns {() => Promise<any>} A function that executes the API call.
   */
  readonly fetch = () => this.projects.getTemplatePreview(this.template().id);
}