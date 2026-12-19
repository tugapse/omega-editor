let made = 0;

/** A small picture of a font's letters. */
export class FontSample {
  /**
   * Draws it.
   * @param file The font's file.
   * @param size The picture's side, in pixels.
   * @returns The picture's URL; whoever asked for it revokes it.
   */
  static async draw(file: Blob, size: number): Promise<string> {
    const family = `omega-sample-${++made}`, face = new FontFace(family, await file.arrayBuffer());
    document.fonts.add(await face.load());
    try {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#e8ebf2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      FontSample.line(ctx, family, 'Ag', size * 0.5, size, size * 0.56);
      FontSample.line(ctx, family, 'áçõ 123', size * 0.19, size, size * 0.86);
      const picture = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!picture) throw new Error('The font could not be drawn.');
      return URL.createObjectURL(picture);
    } finally {
      document.fonts.delete(face);
    }
  }

  /** One line, smaller when it would not fit. */
  private static line(ctx: CanvasRenderingContext2D, family: string, text: string, height: number, size: number, y: number): void {
    ctx.font = `${height}px ${family}`;
    const wide = ctx.measureText(text).width, room = size * 0.9;
    if (wide > room) ctx.font = `${(height * room) / wide}px ${family}`;
    ctx.fillText(text, size / 2, y);
  }
}
