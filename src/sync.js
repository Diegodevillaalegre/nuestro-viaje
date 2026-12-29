// Sincroniza los dos teléfonos por repetidores públicos (Nostr). Solo viaja texto cifrado.
import { schnorr } from '@noble/curves/secp256k1';
import { E, lee, guarda, sella, dessella, recibe, cuandoGuarda, b64, deB64, hex, otro } from './nucleo.js';

const RED = ['wss://relay.damus.io', 'wss://nos.lol', 'wss://relay.primal.net', 'wss://nostr.mom', 'wss://offchain.pub', 'wss://relay.nostr.net'];
// cfg.caduca: fecha desde la que los repetidores pueden borrar todo
export const S = { on: false, est: 'apagado', con: 0, ok: 0, visto: lee('visto', {}), err: '' };
const oy = new Set(); export const alSync = f => (oy.add(f), () => oy.delete(f)); const av = () => oy.forEach(f => f());
let socks = [], et = {}, cola = new Set(), reloj = null, creado = lee('creado', 0), gen = 0;
const urls = () => (globalThis.__RED || RED);

async function evento(p) {
  const { ks, sk, pk } = E.llaves, d = E.doc[p];
  const contenido = b64(await sella(ks, d));
  creado = Math.max(Math.floor(Date.now() / 1000), creado + 1); guarda('creado', creado);
  const tags = [['d', et[p]], ['expiration', String(E.D.cfg.caduca)]];
  const id = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([0, pk, creado, 30078, tags, contenido]))));
  return { id: hex(id), pubkey: pk, created_at: creado, kind: 30078, tags, content: contenido, sig: hex(schnorr.sign(id, sk)) };
}
async function publica() {
  const abiertos = socks.filter(w => w.readyState === 1); if (!abiertos.length || !cola.size) return;
  const ps = [...cola]; cola.clear();
  for (const p of ps) { const e = await evento(p); S.pend = e.id; abiertos.forEach(w => { try { w.send(JSON.stringify(['EVENT', e])); } catch { cola.add(p); } }); }
}
const pronto = (p, ms = 1200) => { cola.add(p); clearTimeout(reloj); reloj = setTimeout(publica, ms); };

function conecta(url, g, espera = 2000) {
  if (g !== gen || !S.on) return;
  let w; try { w = new WebSocket(url); } catch { return; }
  socks.push(w); const mios = {};
  w.onopen = () => { S.con++; S.est = 'conectado'; av(); w.send(JSON.stringify(['REQ', 'vj', { kinds: [30078], authors: [E.llaves.pk], '#d': Object.values(et) }])); espera = 2000; };
  w.onmessage = async m => {
    let x; try { x = JSON.parse(m.data); } catch { return; }
    if (x[0] === 'EVENT' && x[2] && x[2].pubkey === E.llaves.pk) {
      const ev = x[2], t = (ev.tags.find(q => q[0] === 'd') || [])[1], p = Object.keys(et).find(q => et[q] === t); if (!p) return;
      try {
        const u = deB64(ev.content), doc = await dessella(E.llaves.ks, u);
        mios[p] = nuevo(doc); S.visto[p] = Math.max(S.visto[p] || 0, ev.created_at * 1000); guarda('visto', S.visto);
        recibe(p, doc); if (nuevo(E.doc[p]) > mios[p]) pronto(p);
        S.ok++; av();
      } catch { /* evento ajeno o dañado */ }
    } else if (x[0] === 'EOSE') { for (const p of ['pa', 'pb']) if (!mios[p] && nuevo(E.doc[p]) > 0) pronto(p, 400); }
    else if (x[0] === 'OK') { if (x[2]) { S.enviado = Date.now(); S.err = ''; } else S.err = x[3] || ''; av(); }
  };
  w.onclose = () => { socks = socks.filter(q => q !== w); if (g !== gen) return; S.con = socks.filter(q => q.readyState === 1).length; if (!S.con) S.est = navigator.onLine === false ? 'sin internet' : 'reconectando'; av(); setTimeout(() => conecta(url, g, Math.min(espera * 2, 60000)), espera); };
  w.onerror = () => { try { w.close(); } catch { /* nada */ } };
}
const nuevo = d => { let m = 0; for (const k of ['v', 't', 'k', 'c', 'i', 's', 'n']) for (const q in d[k]) m = Math.max(m, d[k][q][d[k][q].length - 1]); return m; };
export async function enciende() {
  if (S.on) return; S.on = true; guarda('sync', 1); S.est = 'conectando'; av(); gen++;
  et = { pa: await E.llaves.etq('pa'), pb: await E.llaves.etq('pb') };
  urls().forEach(u => conecta(u, gen));
}
export function apaga() { S.on = false; guarda('sync', 0); gen++; socks.forEach(w => { try { w.close(); } catch { /* nada */ } }); socks = []; S.con = 0; S.est = 'apagado'; av(); }
export function iniciaSync() {
  cuandoGuarda(p => { if (S.on) pronto(p); });
  addEventListener('storage', e => { if (!e.key || !e.key.startsWith('vj.doc.')) return; const p = e.key.slice(7); try { recibe(p, JSON.parse(e.newValue)); } catch { /* nada */ } });
  const revive = () => { if (S.on && document.visibilityState === 'visible' && !socks.some(w => w.readyState < 2)) { gen++; socks = []; urls().forEach(u => conecta(u, gen)); } };
  document.addEventListener('visibilitychange', revive); addEventListener('online', revive);
  if (lee('sync')) enciende();
}
// enlace para mandar por WhatsApp cuando no hay conexión directa
export async function paquete(p) { const { v, t, k, i, s, c, n } = E.doc[p]; return sella(E.llaves.ks, { p, v, t, k, i, s, c, n }); }
export async function abrePaquete(u) { const d = await dessella(E.llaves.ks, u); return { p: d.p, c: recibe(d.p, d) }; }
export { otro };
