/**
 * Fails if a screenshot is mostly one flat colour: still the opening screen
 * (green), or something black in front of the game.
 */
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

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
const colours = new Map();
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
  for (let x = 0; x < line; x += channels) {
    const colour = (row[x] << 16) | (row[x + 1] << 8) | row[x + 2];
    colours.set(colour, (colours.get(colour) ?? 0) + 1);
  }
  above = row;
}
const [colour, count] = [...colours].sort((one, other) => other[1] - one[1])[0];
const share = count / (width * height);
console.log(`${Math.round(share * 100)}% of the screen is #${colour.toString(16).padStart(6, '0')}.`);
if (share > 0.6) {
  console.error('This is not the game: it is stuck on its opening screen, or something covers it.');
  process.exit(1);
}
