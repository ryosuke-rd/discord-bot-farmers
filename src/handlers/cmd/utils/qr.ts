import { encode } from "uqr";

const ENC = new TextEncoder();

function u32be(n: number): Uint8Array {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n, false);
  return b;
}

function concat(arrays: Uint8Array[]): Uint8Array {
  const len = arrays.reduce((a, b) => a + b.length, 0);
  const out = new Uint8Array(len);
  let off = 0;
  for (const a of arrays) { out.set(a, off); off += a.length; }
  return out;
}

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const b of data) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = ENC.encode(type);
  const combined = concat([typeBytes, data]);
  return concat([u32be(data.length), typeBytes, data, u32be(crc32(combined))]);
}

async function zlibDeflate(data: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream("deflate");
  const writer = cs.writable.getWriter();
  writer.write(data);
  writer.close();
  const chunks: Uint8Array[] = [];
  const reader = cs.readable.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
  }
  return concat(chunks);
}

export async function generateQrPng(text: string): Promise<Uint8Array> {
  const { size, data } = encode(text);
  const scale = 10;
  const margin = 4 * scale;
  const dim = size * scale + margin * 2;

  const raw = new Uint8Array(dim * (1 + dim));
  for (let y = 0; y < dim; y++) {
    raw[y * (1 + dim)] = 0; // filter: None
    for (let x = 0; x < dim; x++) {
      const mx = Math.floor((x - margin) / scale);
      const my = Math.floor((y - margin) / scale);
      const dark = mx >= 0 && my >= 0 && mx < size && my < size && data[my][mx];
      raw[y * (1 + dim) + 1 + x] = dark ? 0 : 255;
    }
  }

  const ihdrData = concat([u32be(dim), u32be(dim), new Uint8Array([8, 0, 0, 0, 0])]);
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

  return concat([
    sig,
    pngChunk("IHDR", ihdrData),
    pngChunk("IDAT", await zlibDeflate(raw)),
    pngChunk("IEND", new Uint8Array(0)),
  ]);
}
