// Los datos del viaje viven cifrados en fuente.cifrada. Con la clave se abren en privado/ para editarlos.
//   node herramientas/caja.mjs abrir CLAVE     crea privado/
//   node herramientas/caja.mjs cerrar          vuelve a cifrar privado/ (usa privado/.clave)
import fs from 'fs'; import { pbkdf2Sync, randomBytes, createCipheriv, createDecipheriv } from 'crypto'; import { brotliCompressSync, brotliDecompressSync } from 'zlib';
const R = new URL('..', import.meta.url).pathname, P = R + 'privado/', F = R + 'fuente.cifrada', L = s => s.toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0').replace(/[^0-9A-Z]/g, '');
const llave = (c, s) => pbkdf2Sync(c + 'fuente', s, 600000, 32, 'sha256'), [, , que, cl] = process.argv;
if (que === 'abrir') {
  const c = L(cl || ''), b = Buffer.from(fs.readFileSync(F, 'utf8'), 'base64'), s = b.subarray(0, 16), v = b.subarray(16, 28), t = b.subarray(-16), d = createDecipheriv('aes-256-gcm', llave(c, s), v); d.setAuthTag(t);
  const o = JSON.parse(brotliDecompressSync(Buffer.concat([d.update(b.subarray(28, -16)), d.final()]))); fs.mkdirSync(P, { recursive: true });
  for (const k in o) fs.writeFileSync(P + k, o[k]); fs.writeFileSync(P + '.clave', c, { mode: 0o600 }); console.log('Listo:', Object.keys(o).join(', '));
} else if (que === 'cerrar') {
  const o = {}; for (const f of fs.readdirSync(P)) if (f !== '.clave') o[f] = fs.readFileSync(P + f, 'utf8');
  const s = randomBytes(16), v = randomBytes(12), k = createCipheriv('aes-256-gcm', llave(fs.readFileSync(P + '.clave', 'utf8').trim(), s), v), z = brotliCompressSync(Buffer.from(JSON.stringify(o)));
  fs.writeFileSync(F, Buffer.concat([s, v, k.update(z), k.final(), k.getAuthTag()]).toString('base64')); console.log('Cifrado:', Object.keys(o).join(', '));
} else console.log('Uso: abrir CLAVE | cerrar');
