import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { ColorPickerComponent } from 'src/app/components/color-picker/color-picker';
import { InpectorTogglePanel } from '../../components/inpector-toggle-panel/inpector-toggle-panel';
import { Color } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.inspectors.color_inspector');

/**
 * @component
 * @description
 * Inspector component responsible for displaying and allowing modification of a selected color.
 * It integrates a color picker and provides visual feedback on the selected color, including
 * calculating a high-contrast text color based on the background luminance.
 */
@Component({
  selector: 'editor-color-inspector',
  imports: [ColorPickerComponent, InpectorTogglePanel],
  templateUrl: './color-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './color-inspector.scss',
})
export class ColorInspector implements OnInit {
  /**
   * @input label The display label for the color inspector.
   */
  @Input() label: string = tr('label.color_inspector');
  /**
   * @input selectedColor The currently selected color object.
   */
  @Input() selectedColor = new Color();
  /**
   * @output colorChange Emitted when the color selection changes.
   * @event Color
   */
  @Output() colorChange = new EventEmitter<Color>();

  r: string = '';
  g: string = '';
  b: string = '';
  a: string = '';

  colorRgbaString = '';

  /**
   * @constructor
   * @param changeDetector The Angular ChangeDetectorRef service.
   */
  constructor(private changeDetector: ChangeDetectorRef) {}

  /**
   * @method ngOnInit
   * @description Initializes the component by updating the local string representations of the selected color's RGBA values.
   */
  ngOnInit() {
    this.updateLocalStrings(
      this.selectedColor.r,
      this.selectedColor.g,
      this.selectedColor.b,
      this.selectedColor.a,
    );
  }

  /**
   * @getter textColor
   * @description Calculates the appropriate text color (dark or light) to ensure high contrast against the selected background color.
   * @returns {string} The hex code for the high-contrast text color.
   */
  get textColor(): string {
    if (!this.selectedColor) return '#ffffff';

    // YIQ formula to calculate perceived brightness
    const yiq =
      (this.selectedColor.r * 255 * 299 +
        this.selectedColor.g * 255 * 587 +
        this.selectedColor.b * 255 * 114) /
      1000;

    return yiq >= 128 ? '#111827' : '#f9fafb';
  }

  /**
   * @method onColorChanged
   * @description Handles the event emitted by the color picker when a new color is selected.
   * @param event The event object containing the new RGBA values and hex string.
   * @param event.rgba An object containing the red, green, blue, and alpha components as numbers.
   * @param event.hex The hexadecimal representation of the selected color.
   */
  onColorChanged($event: {
    rgba: { r: number; g: number; b: number; a: number };
    hex: string;
  }) {
    this.updateLocalStrings(
      $event.rgba.r,
      $event.rgba.g,
      $event.rgba.b,
      $event.rgba.a,
    );
    this.selectedColor.set(
      $event.rgba.r,
      $event.rgba.g,
      $event.rgba.b,
      $event.rgba.a,
    );
    this.colorChange.emit(this.selectedColor);
  }

  /**
   * @private
   * @method updateLocalStrings
   * @description Updates the local string properties (r, g, b, a) with the provided color component values, formatted to two decimal places.
   * @param r The red component value.
   * @param g The green component value.
   * @param b The blue component value.
   * @param a The alpha component value.
   */
  private updateLocalStrings(r: number, g: number, b: number, a: number): void {
    this.r = r.toFixed(2);
    this.g = g.toFixed(2);
    this.b = b.toFixed(2);
    this.a = a.toFixed(2);
  }
}