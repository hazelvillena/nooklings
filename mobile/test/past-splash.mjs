/** Fails if a screenshot is still the opening screen: one flat green and a nookling. */
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const GREEN = [0xb8, 0xde, 0x6f];
const file = readFileSync(process.argv[2]);
const data = [];
let width = 0;
let height = 0;
let channels = 4;
for (let at = 8; at < file.length; ) {
  const size = file.readUInt32BE(at);
  const type = file.toString('latin1', at + 4, at + 8);
  const body = file.subarray(at + 8, at + 8 + size);
  if (type === 'IHDR') {
    [width, height] = [body.readUInt32BE(0), body.readUInt32BE(4)];
    if (body[8] !== 8 || ![2, 6].includes(body[9])) throw new Error('Expected an 8-bit colour screenshot.');
    channels = body[9] === 6 ? 4 : 3;
  }
  if (type === 'IDAT') data.push(body);
  at += size + 12;
}
const raw = inflateSync(Buffer.concat(data));
const line = width * channels;
let above = new Uint8Array(line);
let green = 0;
for (let y = 0; y < height; y += 1) {
  const filter = raw[y * (line + 1)];
  const row = Uint8Array.from(raw.subarray(y * (line + 1) + 1, (y + 1) * (line + 1)));
  for (let x = 0; x < line; x += 1) {
    const left = x < channels ? 0 : row[x - channels];
    const up = above[x];
    const corner = x < channels ? 0 : above[x - channels];
    const guess = left + up - corner;
    const [a, b, c] = [Math.abs(guess - left), Math.abs(guess - up), Math.abs(guess - corner)];
    row[x] += [0, left, up, (left + up) >> 1, a <= b && a <= c ? left : b <= c ? up : corner][filter];
  }
  for (let x = 0; x < line; x += channels) if (GREEN.every((value, index) => Math.abs(row[x + index] - value) < 8)) green += 1;
  above = row;
}
const share = green / (width * height);
console.log(`${Math.round(share * 100)}% of the screen is the opening screen's green.`);
if (share > 0.6) {
  console.error('Stuck on the opening screen.');
  process.exit(1);
}
