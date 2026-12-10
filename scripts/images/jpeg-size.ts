/**
 * Reads the width and height of a JPEG file from its bytes, without decoding the image.
 * The size is in the start-of-frame segment (SOF0 to SOF15, except DHT, JPG and DAC markers).
 * Kept free of `sips` so the content check also runs on Linux.
 */
export interface PixelSize {
  width: number;
  height: number;
}

const NOT_FRAME = new Set([0xc4, 0xc8, 0xcc]);

export function jpegSize(bytes: Uint8Array): PixelSize {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('not a JPEG file');
  let i = 2;
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) throw new Error(`broken JPEG: no marker at byte ${i}`);
    const marker = bytes[i + 1] as number;
    // Fill bytes and markers without a length.
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const length = ((bytes[i + 2] as number) << 8) | (bytes[i + 3] as number);
    if (marker >= 0xc0 && marker <= 0xcf && !NOT_FRAME.has(marker)) {
      if (i + 9 > bytes.length) break;
      const height = ((bytes[i + 5] as number) << 8) | (bytes[i + 6] as number);
      const width = ((bytes[i + 7] as number) << 8) | (bytes[i + 8] as number);
      return { width, height };
    }
    i += 2 + length;
  }
  throw new Error('JPEG has no frame header before the image data');
}
