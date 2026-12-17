import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { EditorSettingsService } from '@editor/core/editor.settings';
import { PopoverPosition } from '@editor/shared/color-popover/popover-position';
import { GizmoSnap, SNAP_LIMITS, SnapSettings } from '@editor/viewport/gizmos/drag/gizmo-snap';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.snap_settings');

interface StepField {
  key: keyof SnapSettings;
  label: string;
  unit: string;
  min: number;
  max: number;
}

/** The toolbar's button for the steps that the gizmos take while Ctrl is held. */
@Component({
  selector: 'editor-snap-settings',
  templateUrl: './snap-settings.html',
  styleUrl: './snap-settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnapSettingsButton {
  protected readonly tr = tr;
  protected readonly fields: StepField[] = [
    { key: 'move', label: tr('label.grid'), unit: 'm', ...SNAP_LIMITS.move },
    { key: 'rotate', label: tr('label.angle'), unit: '°', ...SNAP_LIMITS.rotate },
    { key: 'scale', label: tr('label.scale'), unit: '%', ...SNAP_LIMITS.scale },
  ];
  protected readonly open = signal(false);

  private readonly service = inject(EditorSettingsService);
  protected readonly steps = toSignal(
    this.service.onSettingsChanged.pipe(map((settings) => ({ ...settings.snap }))),
    { requireSync: true },
  );
  private readonly button = viewChild.required<ElementRef<HTMLElement>>('button');
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  /** Puts the panel under the button when it opens. */
  protected onToggle(event: Event): void {
    this.open.set((event as ToggleEvent).newState === 'open');
    if (!this.open()) return;
    const panel = this.panel().nativeElement;
    const { left, top } = PopoverPosition.beside(
      this.button().nativeElement.getBoundingClientRect(),
      { width: panel.offsetWidth, height: panel.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
    );
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  }

  /** Uses and remembers a step. What is not a number is put back. */
  protected set(key: keyof SnapSettings, input: HTMLInputElement): void {
    const { settings } = this.service;
    if (input.value !== '' && Number.isFinite(input.valueAsNumber)) {
      settings.snap = GizmoSnap.clean({ ...settings.snap, [key]: input.valueAsNumber });
      this.service.apply();
    }
    input.value = String(settings.snap[key]);
  }
}
