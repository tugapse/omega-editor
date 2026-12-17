/** What covers the canvas: the progress bar while the game loads, and messages. */
export class PlayerScreen {
  private readonly overlay = document.getElementById('overlay')!;
  private readonly bar = document.getElementById('bar')!;
  private readonly message = document.getElementById('message')!;
  private shown = 0;

  /** The bar never goes back, though files found on the way make the total grow. */
  progress(done: number, total: number): void {
    this.shown = Math.max(this.shown, total ? done / total : 0);
    this.bar.style.setProperty('--progress', String(this.shown));
  }

  show(text: string): void {
    this.message.textContent = text;
    this.overlay.className = 'message';
  }

  hide(): void {
    this.overlay.className = 'hidden';
  }
}
