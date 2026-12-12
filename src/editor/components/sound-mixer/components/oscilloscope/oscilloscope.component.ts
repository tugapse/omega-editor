import { Component, ChangeDetectionStrategy, ViewChild, ElementRef, OnDestroy, AfterViewInit, inject } from '@angular/core';
import { AudioService } from '@editor/services/audio.service';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.sound_mixer.oscilloscope');

@Component({
  selector: 'app-oscilloscope',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="oscilloscope-container">
      <span class="oscilloscope-label">{{ tr('label.oscilloscope_label') }}</span>
      <canvas #oscilloscopeCanvas class="oscilloscope-canvas"></canvas>
    </div>
  `,
  styleUrl: './oscilloscope.component.scss',
})
export class OscilloscopeComponent implements AfterViewInit, OnDestroy {
  protected readonly tr = tr;

  @ViewChild('oscilloscopeCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private audioService = inject(AudioService);
  private animationId: number | null = null;
  private analyser: AnalyserNode | null = null;
  private resizeObserver: ResizeObserver | null = null;

  ngAfterViewInit(): void {
    this.initAnalyser();
    this.resizeCanvas();
    const parent = this.canvasRef?.nativeElement.parentElement;
    if (parent && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
      this.resizeObserver.observe(parent);
    }
    this.start();
  }

  ngOnDestroy(): void {
    if (this.animationId !== null) cancelAnimationFrame(this.animationId);
    this.resizeObserver?.disconnect();
  }

  private initAnalyser(): void {
    const engine = (this.audioService as any).engine;
    if (engine) {
      this.analyser = engine.getAnalyser();
    } else if (typeof this.audioService.getAnalyserNode === 'function') {
      this.analyser = this.audioService.getAnalyserNode();
    }
  }

  private resizeCanvas(): void {
    if (!this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  private start(): void {
    if (!this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const computedStyles = window.getComputedStyle(canvas);
    const bgFill = computedStyles.getPropertyValue('--canvas-bg').trim() || '#0f111a';
    const strokeColor = computedStyles.getPropertyValue('--canvas-stroke').trim() || '#82aaff';

    const bufferLength = this.analyser?.frequencyBinCount ?? 256;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      this.animationId = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      const midY = h / 2;

      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, w, h);

      // Subtle center reference line so the scope never looks like a dead empty box.
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      if (!this.analyser) return;
      this.analyser.getByteTimeDomainData(dataArray);

      ctx.lineWidth = 1.75;
      ctx.strokeStyle = strokeColor;
      ctx.beginPath();

      const sliceWidth = w / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * h) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(w, midY);
      ctx.stroke();
    };

    draw();
  }
}
