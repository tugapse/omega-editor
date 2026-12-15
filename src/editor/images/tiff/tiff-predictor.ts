/**
 * Swaps a 16-bit word's bytes.
 * @param v The word.
 * @returns The word with its bytes swapped.
 */
function swap(v: number): number {
  return ((v & 0xff) << 8) | (v >> 8);
}

/**
 * Repairs 16-bit big-endian samples whose horizontal differences were added
 * up as little-endian words: takes the sums back to differences, and adds
 * those up in the right byte order.
 * @param samples The samples, row by row, channels together; changed in place.
 * @param width The image's width in pixels.
 * @param channels Samples per pixel.
 * @param blockWidth Width in pixels of the file's tiles (the image's, for strips): the sums start again in each.
 */
export function undoNativePredictor(samples: Uint16Array, width: number, channels: number, blockWidth: number): void {
  const row = width * channels;
  const block = blockWidth * channels;
  for (let start = 0; start < samples.length; start += row) {
    for (let x0 = 0; x0 < row; x0 += block) {
      const end = Math.min(x0 + block, row);
      for (let c = 0; c < channels; c++) {
        let lastSum = 0;
        let value = 0;
        for (let x = x0 + c; x < end; x += channels) {
          const sum = swap(samples[start + x]);
          value = (value + swap((sum - lastSum) & 0xffff)) & 0xffff;
          lastSum = sum;
          samples[start + x] = value;
        }
      }
    }
  }
}
