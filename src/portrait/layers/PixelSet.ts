/**
 * A set of picture cells, for the painters that ask "is the cell beside this one part of the shape?" several times
 * for every pixel (a mass of hair, a hat). One byte a cell in a table kept between uses: asking is one read.
 * It answers exactly as the Set of `(y << 7) | (x & 0x7f)` keys it replaces: any x, any y from 0 up.
 */
export class PixelSet {
  private bits = new Uint8Array(128 << 7);
  private rows = 128;
  // the rows written since the last clear (only they are wiped)
  private lo = 0;
  private hi = -1;

  /** Empty the set. */
  clear(): this {
    if (this.hi >= this.lo) this.bits.fill(0, this.lo << 7, (this.hi + 1) << 7);
    this.lo = this.rows;
    this.hi = -1;
    return this;
  }

  add(x: number, y: number): void {
    if (y < 0) return; // never asked for: has() is false above the picture
    if (y >= this.rows) {
      const rows = Math.max(y + 1, this.rows * 2), bits = new Uint8Array(rows << 7);
      bits.set(this.bits);
      this.bits = bits;
      this.rows = rows;
    }
    this.bits[(y << 7) | (x & 0x7f)] = 1;
    if (y < this.lo) this.lo = y;
    if (y > this.hi) this.hi = y;
  }

  has(x: number, y: number): boolean {
    return y >= 0 && y < this.rows && this.bits[(y << 7) | (x & 0x7f)] === 1;
  }
}
