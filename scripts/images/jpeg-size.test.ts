import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { jpegSize } from './jpeg-size';

/** A minimal JPEG header: SOI, an APP0 segment, then a frame header with the given marker. */
function header(frameMarker: number, width: number, height: number): Uint8Array {
  const app0 = [0xff, 0xe0, 0x00, 0x06, 0x4a, 0x46, 0x49, 0x46];
  // A DHT segment before the frame must be skipped, not read as a frame.
  const dht = [0xff, 0xc4, 0x00, 0x03, 0x00];
  const frame = [
    0xff,
    frameMarker,
    0x00,
    0x0b,
    0x08,
    height >> 8,
    height & 0xff,
    width >> 8,
    width & 0xff,
    0x01,
    0x01,
    0x11,
    0x00,
  ];
  return Uint8Array.from([0xff, 0xd8, ...app0, ...dht, ...frame, 0xff, 0xda]);
}

describe('jpegSize', () => {
  it('reads a baseline frame header', () => {
    expect(jpegSize(header(0xc0, 960, 640))).toEqual({ width: 960, height: 640 });
  });

  it('reads a progressive frame header', () => {
    expect(jpegSize(header(0xc2, 872, 1400))).toEqual({ width: 872, height: 1400 });
  });

  it('reads a real photo of the catalog', () => {
    const file = join(__dirname, '../../public/images/species/korsak.jpg');
    expect(jpegSize(readFileSync(file))).toEqual({ width: 960, height: 1413 });
  });

  it('rejects a file that is not a JPEG', () => {
    expect(() => jpegSize(Uint8Array.from([0x89, 0x50, 0x4e, 0x47]))).toThrow('not a JPEG');
  });

  it('rejects a JPEG with no frame header', () => {
    expect(() => jpegSize(Uint8Array.from([0xff, 0xd8, 0xff, 0xda]))).toThrow('no frame header');
  });
});
