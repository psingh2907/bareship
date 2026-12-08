// Renders the browser and home-screen icons from the app icon (../assets/brand/icon.svg): favicon.ico (for
// tools that ask for /favicon.ico), apple-touch-icon.png, and the 192 and 512 px icons the web manifest
// lists. Browsers that read SVG use public/favicon.svg. Run after changing the icon, and commit the files:
//   node scripts/icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const root = new URL('..', import.meta.url).pathname;
const icon = readFileSync(`${root}../assets/brand/icon.svg`);
const png = size => sharp(icon, { density: 300 }).resize(size, size).png().toBuffer();

// An ICO file holding one 32×32 PNG (every current browser reads a PNG inside an ICO).
const ico = await png(32);
const header = Buffer.alloc(22);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(ico.length, 14); // image size
header.writeUInt32LE(22, 18); // image offset
writeFileSync(`${root}public/favicon.ico`, Buffer.concat([header, ico]));

writeFileSync(`${root}public/apple-touch-icon.png`, await png(180));
writeFileSync(`${root}public/icon-192.png`, await png(192));
writeFileSync(`${root}public/icon-512.png`, await png(512));
console.log('icons: favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png');
