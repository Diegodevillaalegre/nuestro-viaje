// Arma index.html (un solo archivo) a partir de src/ y privado/. Uso: node build.mjs
import fs from 'fs'; import { execFileSync } from 'child_process'; import { pbkdf2Sync, randomBytes, createCipheriv, createHash } from 'crypto'; import { deflateRawSync, gzipSync } from 'zlib'; import esbuild from 'esbuild';
const R = new URL('.', import.meta.url).pathname, S = R + '.obra/'; fs.mkdirSync(S, { recursive: true });
const ALF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', fk = R + 'privado/.clave';
if (!fs.existsSync(fk)) fs.writeFileSync(fk, [...randomBytes(20)].map(b => ALF[b & 31]).join(''), { mode: 0o600 });
const clave = fs.readFileSync(fk, 'utf8').trim(), IT = 150000;
const cifra = buf => { const s = fs.existsSync(R + 'privado/.sal') ? Buffer.from(fs.readFileSync(R + 'privado/.sal', 'utf8'), 'base64') : (() => { const x = randomBytes(16); fs.writeFileSync(R + 'privado/.sal', x.toString('base64')); return x; })(); const v = randomBytes(12), k = pbkdf2Sync(clave, s, IT, 64, 'sha256').subarray(0, 32), c = createCipheriv('aes-256-gcm', k, v), z = deflateRawSync(buf, { level: 9 }); return { i: IT, s: s.toString('base64'), v: v.toString('base64'), c: Buffer.concat([c.update(z), c.final(), c.getAuthTag()]).toString('base64') }; };
const m = await Promise.all(['viaje', 'contenido', 'contenido2'].map(x => import(R + 'privado/' + x + '.mjs'))), datos = Object.assign({}, ...m.map(x => ({ ...x })));
for (const g of ['rail', 'geo']) datos[g] = JSON.parse(fs.readFileSync(R + 'privado/' + g + '.json'));
delete datos.lugares;
// evita que nombres como Tenryū-ji se corten en el guion
const SIN = new Set(['g', 'u', 'jp', 'j', 'jt', 'ga', 'gde', 'fg', 'cod', 'dir', 'guia', 'id', 'pid', 'est', 'rail', 'geo', 'etiquetas', 'lk']);
const une = (x, k) => SIN.has(k) ? x : typeof x === 'string' ? x.replace(/([A-Za-zāīūēōĀŌ])-(ji|in|dera|jō|dō|mae|en|gū|chō|ku|jinja|kōen|Kart|Bank|Button)(?![A-Za-zāīūēō])/g, '$1-\u2060$2') : Array.isArray(x) ? x.map(y => une(y, k)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([q, y]) => [q, une(y, q)])) : x;
for (const k in datos) datos[k] = une(datos[k], k);
const json = JSON.stringify(datos), carga = cifra(Buffer.from(json));
// letras: solo los signos que se usan
const js0 = fs.readdirSync(R + 'src').map(f => fs.readFileSync(R + 'src/' + f, 'utf8')).join(''); const base = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + 'áéíóúüñÁÉÍÓÚÜÑ¿¡°«»“”‘’–—…•·×◎○△¥€āīūēōĀĪŪĒŌ⌫←→' + Array.from({ length: 86 }, (_, i) => String.fromCharCode(0x3041 + i)).join('') + Array.from({ length: 90 }, (_, i) => String.fromCharCode(0x30a1 + i)).join('') + '、。「」『』（）！？：ー〜・％＋＆／０１２３４５６７８９〒家合駅時分円';
const todo = [...new Set(json + js0 + base)].join(''), latino = [...new Set(base + (json.match(/"(?:n|t|m|titulo|ti)":"[^"]*"/g) || []).join('') + js0.replace(/[^\u0000-\u024f\u2010-\u2030]/g, '') + '一二三四五六七八九十百千万円〇月日火水木金土合')].join('');
const letra = (f, t, o) => { fs.writeFileSync(S + 't.txt', t); execFileSync('pyftsubset', [R + 'letras/' + f, '--text-file=' + S + 't.txt', '--flavor=woff2', '--layout-features=kern,palt,liga,ccmp,locl,mark', '--no-hinting', '--desubroutinize', '--output-file=' + S + o], { stdio: 'inherit' }); const b = fs.readFileSync(S + o); console.log(o, (b.length / 1024).toFixed(0) + ' KB'); return b.toString('base64'); };
const F = [['Dela Gothic One', 400, 'DelaGothicOne-Regular.ttf', latino], ['M PLUS Rounded 1c', 500, 'MPLUSRounded1c-Medium.ttf', todo], ['M PLUS Rounded 1c', 800, 'MPLUSRounded1c-ExtraBold.ttf', todo], ['DotGothic16', 400, 'DotGothic16-Regular.ttf', [...new Set(base.replace(/[\u3040-\u30ff]/g, ''))].join('')]].map(([n, w, f, t], i) => `@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${letra(f, t, i + '.woff2')}) format('woff2')}`).join('');
const css = esbuild.transformSync(fs.readFileSync(R + 'node_modules/leaflet/dist/leaflet.css', 'utf8').replace(/url\((?!data)[^)]*\)/g, 'none') + fs.readFileSync(R + 'src/estilo.css', 'utf8'), { loader: 'css', minify: true }).code;
const js = esbuild.buildSync({ entryPoints: [R + 'src/main.jsx'], bundle: true, minify: true, format: 'iife', target: 'es2020', jsx: 'automatic', jsxImportSource: 'preact', write: false, legalComments: 'none' }).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const icono = q => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${q ? 0 : 96}" fill="#1C2C5E"/><g transform="translate(256 256) scale(${q ? 3 : 3.9}) translate(-50 -50)"><g fill="#fffffc">${[0, 1, 2, 3, 4].map(i => { const a = (-90 + i * 72) * Math.PI / 180; return `<circle cx="${50 + Math.cos(a) * 25}" cy="${50 + Math.sin(a) * 25}" r="20.5"/>`; }).join('')}<circle cx="50" cy="50" r="15"/></g><g stroke="#E4371B" stroke-width="3" stroke-linecap="round">${[0, 1, 2, 3, 4].map(i => { const a = (-54 + i * 72) * Math.PI / 180; return `<path d="M${50 + Math.cos(a) * 9} ${50 + Math.sin(a) * 9}L${50 + Math.cos(a) * 25} ${50 + Math.sin(a) * 25}"/>`; }).join('')}</g><circle cx="50" cy="50" r="6.5" fill="#E4371B"/></g></svg>`;
const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Nuestro viaje</title><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#1C2C5E"><meta name="color-scheme" content="light"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="iconos/192.png"><link rel="apple-touch-icon" href="iconos/192.png">
<style>${F}${css}</style></head><body><div id="raiz"></div><noscript>Esta página necesita JavaScript.</noscript>
<script>window.CARGA=${JSON.stringify(carga)}</script>
<script>${js}</script></body></html>
`;
const out = (process.env.SALIDA || R) + '/'; fs.mkdirSync(out + 'iconos', { recursive: true }); fs.writeFileSync(out + 'index.html', html);
const ver = createHash('sha256').update(html).digest('hex').slice(0, 10);
fs.writeFileSync(out + 'sw.js', `// Guarda la página completa para usarla sin internet
const V='viaje-${ver}',A=['./','./index.html','./manifest.webmanifest','./iconos/192.png','./iconos/512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('viaje-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 if(e.request.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(V);try{const t=new AbortController(),i=setTimeout(()=>t.abort(),4000),r=await fetch(e.request,{signal:t.signal});clearTimeout(i);if(r.ok){c.put('./index.html',r.clone());return r}}catch{}return(await c.match('./index.html'))||(await caches.match('./'))||Response.error()})());return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
`);
fs.writeFileSync(out + 'manifest.webmanifest', JSON.stringify({ name: 'Nuestro viaje', short_name: 'Nuestro viaje', id: './', start_url: './', scope: './', display: 'standalone', orientation: 'any', background_color: '#1C2C5E', theme_color: '#1C2C5E', lang: 'es', icons: [{ src: 'iconos/192.png', sizes: '192x192', type: 'image/png' }, { src: 'iconos/512.png', sizes: '512x512', type: 'image/png' }, { src: 'iconos/512m.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
for (const [n, w, q] of [['192', 192, 0], ['512', 512, 0], ['512m', 512, 1]]) if (!fs.existsSync(out + `iconos/${n}.png`)) { fs.writeFileSync(S + 'i.html', `<style>*{margin:0}svg{display:block;width:${w}px;height:${w}px}</style>${icono(q)}`); execFileSync('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', `--window-size=${w},${w}`, `--screenshot=${out}iconos/${n}.png`, 'file://' + S + 'i.html'], { stdio: 'ignore' }); }
fs.writeFileSync(out + '.nojekyll', '');
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB', 'js', (js.length / 1024).toFixed(0), 'css', (css.length / 1024).toFixed(0), 'datos', (carga.c.length / 1024).toFixed(0), 'gzip', (gzipSync(html).length / 1024).toFixed(0), ver);
