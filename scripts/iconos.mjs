// Genera los íconos PNG de la app a partir de public/icons/icono.svg
import sharp from 'sharp';

const svg = 'public/icons/icono.svg';
for (const t of [192, 512]) {
  await sharp(svg).resize(t, t).png().toFile(`public/icons/icono-${t}.png`);
}
// Versión "maskable": el dibujo un poco más pequeño para que Android lo recorte en círculo sin cortarlo
const interior = await sharp(svg).resize(410, 410).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#4a1424' } })
  .composite([{ input: interior, gravity: 'center' }])
  .png()
  .toFile('public/icons/icono-maskable-512.png');
console.log('Íconos listos');

// Favicon: dibujo simplificado (sin el reflector) para que se lea bien en 16 y 32 px
const fav = 'public/favicon.svg';
const tamanos = [16, 32, 48];
const pngs = await Promise.all(tamanos.map((t) => sharp(fav, { density: 300 }).resize(t, t).png().toBuffer()));
await sharp(pngs[1]).toFile('public/favicon-32.png');
await sharp(fav, { density: 300 }).resize(180, 180).flatten({ background: '#4a1424' }).png().toFile('public/apple-touch-icon.png');
// favicon.ico con PNG dentro (16, 32 y 48 px)
const cab = Buffer.alloc(6 + 16 * pngs.length);
cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(pngs.length, 4);
let pos = cab.length;
pngs.forEach((p, i) => {
  const o = 6 + 16 * i, t = tamanos[i];
  cab.writeUInt8(t, o); cab.writeUInt8(t, o + 1); cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6);
  cab.writeUInt32LE(p.length, o + 8); cab.writeUInt32LE(pos, o + 12); pos += p.length;
});
(await import('node:fs')).writeFileSync('public/favicon.ico', Buffer.concat([cab, ...pngs]));
console.log('Favicon listo');
