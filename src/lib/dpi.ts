/**
 * Injects genuine DPI metadata directly into JPEG (JFIF APP0) and PNG (pHYs)
 * binaries in the browser so government upload validators read the exact DPI.
 */

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeUInt32BE(buf: Uint8Array, value: number, offset: number): void {
  buf[offset] = (value >>> 24) & 0xff;
  buf[offset + 1] = (value >>> 16) & 0xff;
  buf[offset + 2] = (value >>> 8) & 0xff;
  buf[offset + 3] = value & 0xff;
}

export function setJpegDpi(buffer: ArrayBuffer, dpi: number): Blob {
  const bytes = new Uint8Array(buffer);
  const clampedDpi = Math.max(1, Math.min(65535, Math.round(dpi)));

  // Check JPEG SOI marker (0xFF 0xD8)
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return new Blob([bytes], { type: "image/jpeg" });
  }

  // Case 1: Already starts with JFIF APP0 marker
  if (
    bytes.length >= 18 &&
    bytes[2] === 0xff &&
    bytes[3] === 0xe0 &&
    bytes[6] === 0x4a && // J
    bytes[7] === 0x46 && // F
    bytes[8] === 0x49 && // I
    bytes[9] === 0x46 && // F
    bytes[10] === 0x00
  ) {
    const out = new Uint8Array(bytes);
    out[13] = 1; // units: dots per inch
    out[14] = (clampedDpi >> 8) & 0xff;
    out[15] = clampedDpi & 0xff;
    out[16] = (clampedDpi >> 8) & 0xff;
    out[17] = clampedDpi & 0xff;
    return new Blob([out], { type: "image/jpeg" });
  }

  // Case 2: No JFIF APP0 marker — insert a standard 18-byte JFIF header after SOI
  const jfif = new Uint8Array([
    0xff, 0xe0, // APP0 marker
    0x00, 0x10, // length = 16
    0x4a, 0x46, 0x49, 0x46, 0x00, // "JFIF\0"
    0x01, 0x02, // version 1.2
    0x01, // units: dpi
    (clampedDpi >> 8) & 0xff,
    clampedDpi & 0xff,
    (clampedDpi >> 8) & 0xff,
    clampedDpi & 0xff,
    0x00, 0x00, // thumbnail 0x0
  ]);

  const out = new Uint8Array(bytes.length + jfif.length);
  out.set(bytes.subarray(0, 2), 0);
  out.set(jfif, 2);
  out.set(bytes.subarray(2), 2 + jfif.length);
  return new Blob([out], { type: "image/jpeg" });
}

export function setPngDpi(buffer: ArrayBuffer, dpi: number): Blob {
  const bytes = new Uint8Array(buffer);
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 33 || sig.some((b, i) => bytes[i] !== b)) {
    return new Blob([bytes], { type: "image/png" });
  }

  const ppm = Math.max(1, Math.round(dpi / 0.0254)); // pixels per meter
  const physChunk = new Uint8Array(4 + 4 + 9 + 4);
  writeUInt32BE(physChunk, 9, 0); // length
  physChunk[4] = 0x70; // p
  physChunk[5] = 0x48; // H
  physChunk[6] = 0x59; // Y
  physChunk[7] = 0x73; // s
  writeUInt32BE(physChunk, ppm, 8);
  writeUInt32BE(physChunk, ppm, 12);
  physChunk[16] = 1; // unit specifier: meter
  const crc = crc32(physChunk.subarray(4, 17));
  writeUInt32BE(physChunk, crc, 17);

  // Strip any existing pHYs chunk and insert the new one right after IHDR
  const chunks: Uint8Array[] = [bytes.subarray(0, 8)];
  let offset = 8;
  let inserted = false;

  while (offset + 8 <= bytes.length) {
    const length =
      ((bytes[offset] << 24) >>> 0) +
      (bytes[offset + 1] << 16) +
      (bytes[offset + 2] << 8) +
      bytes[offset + 3];
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7]
    );
    const totalLen = 12 + length;
    if (offset + totalLen > bytes.length) break;

    if (type !== "pHYs") {
      chunks.push(bytes.subarray(offset, offset + totalLen));
    }
    if (type === "IHDR" && !inserted) {
      chunks.push(physChunk);
      inserted = true;
    }
    offset += totalLen;
  }

  const totalSize = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return new Blob([out], { type: "image/png" });
}

export async function applyDpiMetadata(
  blob: Blob,
  mimeType: string,
  dpi: number
): Promise<Blob> {
  if (mimeType === "image/jpeg") {
    return setJpegDpi(await blob.arrayBuffer(), dpi);
  }
  if (mimeType === "image/png") {
    return setPngDpi(await blob.arrayBuffer(), dpi);
  }
  return blob;
}