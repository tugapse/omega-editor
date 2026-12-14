import { Component, ElementRef, Input, Output, EventEmitter, ViewChild, AfterViewInit, HostListener, OnChanges, ChangeDetectionStrategy } from '@angular/core';

/**
 * @component
 * @description A visual gizmo component used for interactive manipulation of vector properties (X, Y, Z)
 * via mouse interaction on a canvas element. It supports trackball rotation (for X/Y) and roll/twist (for Z).
 */
@Component({
  selector: 'editor-vector-gizmo',
 template: `<canvas #canvas width="80" height="80" (mousedown)="onMouseDown($event)"></canvas>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    canvas {
      cursor: crosshair;
      border-radius: 50%;
      background: #1e1e1e;
      display: block;
      margin: 10px auto;
    }
  `]
})
export class EditorVectorGizmoComponent implements AfterViewInit, OnChanges {
  /**
   * @input The initial X coordinate value to display/manipulate.
   * @type {number}
   */
  @Input() x: number = 0;
  /**
   * @input The initial Y coordinate value to display/manipulate.
   * @type {number}
   */
  @Input() y: number = 0;
  /**
   * @input The initial Z coordinate value (angle in degrees) to display/manipulate.
   * @type {number}
   */
  @Input() z: number = 0;
  
  /**
   * @output Emits an event whenever a value (X, Y, or Z) is changed by user interaction.
   * @emits {index: number, value: number}
   */
  @Output() valueChange = new EventEmitter<{ index: number, value: number }>();

  /**
   * @viewChild Reference to the HTMLCanvasElement used for drawing the gizmo.
   * @type {ElementRef<HTMLCanvasElement>}
   */
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  /**
   * @private The 2D rendering context for the canvas.
   * @type {CanvasRenderingContext2D}
   */
  private ctx!: CanvasRenderingContext2D;

  /** @private Tracks if the mouse is currently interacting with the gizmo. */
  private isDragging = false;
  /** @private Defines the current interaction mode: 'trackball', 'roll', or null. */
  private dragMode: 'trackball' | 'roll' | null = null;
  /** @private Stores the last known mouse coordinates for delta calculation. */
  private lastMouse = { x: 0, y: 0 };
  /** @private Stores the initial angle when 'roll' mode is activated. */
  private initialAngle = 0;
  /** @private Stores the initial Z value when 'roll' mode is activated. */
  private initialZ = 0;

  /**
   * @method ngAfterViewInit
   * @description Initializes the canvas context and draws the initial state of the gizmo.
   */
  ngAfterViewInit() {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.drawGizmo();
  }

  /**
   * @method ngOnChanges
   * @description Redraws the gizmo whenever any of the bound input properties (x, y, z) change.
   */
  ngOnChanges() {
    if (this.ctx) this.drawGizmo();
  }

  /**
   * @method onMouseDown
   * @description Handles the mouse down event on the canvas to determine the drag mode (trackball or roll).
   * @param {MouseEvent} event The mouse event object.
   */
  onMouseDown(event: MouseEvent) {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const cx = event.clientX - rect.left - rect.width / 2;
    const cy = event.clientY - rect.top - rect.height / 2;
    const dist = Math.hypot(cx, cy);

    const outerRadius = rect.width / 2;
    const innerRadius = outerRadius * 0.75;

    if (dist <= innerRadius) {
      this.dragMode = 'trackball';
    } else if (dist <= outerRadius) {
      this.dragMode = 'roll';
      this.initialAngle = Math.atan2(cy, cx);
      this.initialZ = this.z;
    } else {
      return;
    }

    this.isDragging = true;
    this.lastMouse = { x: event.clientX, y: event.clientY };
  }

  /**
   * @hostListener
   * @method onMouseMove
   * @description Handles mouse movement events when the gizmo is actively being dragged.
   * @param {MouseEvent} event The mouse event object.
   */
  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;

    const sensitivity = 0.015; 
    if (this.dragMode === 'trackball') {
      const dx = event.clientX - this.lastMouse.x;
      const dy = event.clientY - this.lastMouse.y;
      
      this.valueChange.emit({ index: 0, value: this.x - -dx * sensitivity });
      this.valueChange.emit({ index: 1, value: this.y - dy * sensitivity });
      
      this.lastMouse = { x: event.clientX, y: event.clientY };
    } else if (this.dragMode === 'roll') {
      const rect = this.canvasRef.nativeElement.getBoundingClientRect();
      const cx = event.clientX - rect.left - rect.width / 2* sensitivity;
      const cy = event.clientY - rect.top - rect.height / 2* sensitivity;
      
      let angleDiff = Math.atan2(cy, cx) - this.initialAngle;
      
      if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      
      const degrees = angleDiff * (180 / Math.PI);
      this.valueChange.emit({ index: 2, value: this.initialZ - degrees });
    }
  }

  /**
   * @hostListener
   * @method onMouseUp
   * @description Resets the dragging state when the mouse button is released anywhere on the window.
   */
  @HostListener('window:mouseup')
  onMouseUp() {
    this.isDragging = false;
    this.dragMode = null;
  }

  /**
   * @private
   * @method drawGizmo
   * @description Renders the visual representation of the gizmo onto the canvas based on current input values (x, y, z).
   */
  private drawGizmo() {
    const width = this.canvasRef.nativeElement.width;
    const height = this.canvasRef.nativeElement.height;
    const cx = width / 2;
    const cy = height / 2;
    const outerRadius = cx - 2;
    const innerRadius = outerRadius * 0.75;

    this.ctx.clearRect(0, 0, width, height);

    this.ctx.beginPath();
    this.ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    this.ctx.fillStyle = '#333';
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
    this.ctx.fillStyle = '#222';
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
    this.ctx.strokeStyle = '#444';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.save();
    this.ctx.translate(cx, cy);
    this.ctx.rotate(this.z * (Math.PI / 180));
    this.ctx.beginPath();
    this.ctx.moveTo(0, -innerRadius);
    this.ctx.lineTo(0, -outerRadius);
    this.ctx.strokeStyle = '#ffaa00';
    this.ctx.lineWidth = 4;
    this.ctx.stroke();
    this.ctx.restore();
  }
}