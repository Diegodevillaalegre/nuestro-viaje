import { useEffect, useRef, useState } from 'preact/hooks';
import L from 'leaflet';
import { E, bloque, cierre, gmaps, gembed, cerrado, fecha, lee, guarda, secreta, aLugar } from './nucleo.js';
import { planDe, Linea, dirDe, oculto } from './viaje.jsx'; import { aHora } from './plan.js';
import { Ic, Ext, aviso, Cabeza, MapaG } from './ui.jsx';

const dec = s => { const o = []; let i = 0, a = 0, b = 0; while (i < s.length) { for (const k of [0, 1]) { let r = 0, h = 0, c; do { c = s.charCodeAt(i++) - 63; r |= (c & 31) << h; h += 5; } while (c >= 32); const d = r & 1 ? ~(r >> 1) : r >> 1; if (k) b += d; else a += d; } o.push([a / 1e5, b / 1e5]); } return o; };
const COL = { d: '#E4371B', p: '#1C2C5E', l: '#F8B500' };
const pin = (t, c, g) => L.divIcon({ className: 'pin', html: `<span style="--c:${c}"${g ? ' class="g"' : ''}>${t}</span>`, iconSize: [30, 30], iconAnchor: [15, 15] });
let geo = null;
const prepara = () => geo || (geo = { tierra: E.D.geo.L.flatMap(z => z.map(a => a.map(dec))), rios: E.D.geo.R.map(([w, p]) => [w, dec(p)]), vias: E.D.geo.V.map(v => ({ ...v, q: v.p.map(dec) })), est: E.D.geo.S });
export function puntosDia(d) {
  const P = planDe(d), o = []; let n = 0;
  for (const x of P) { if (x.t === 'tras') continue; const q = x.t === 'voto' ? x.op : x; if (!q || !q.ll || x.t === 'via') continue; if (x.t === 'voto' && secreta(x.id)) continue; n++; o.push({ ll: q.ll, fin: q.fin, n: q.n, h: aHora(x.s), i: n, g: q.g, jp: q.jp, pid: q.pid, dep: q.alo }); }
  return o;
}
export function rutasDia(d) { return planDe(d).filter(x => x.t === 'tras' && x.sel && !oculto(x)).map(x => ({ a: x.de.ll, b: x.a.ll, legs: x.sel.legs, id: x.sel.id })); }
const tramos = d => planDe(d).filter(x => (x.t === 'tras' && !oculto(x)) || x.t === 'via').map(x => x.t === 'via' ? { h: aHora(x.s), n: x.n, u: gembed(x.gde, x.ga, x.sel.ic === 'taxi' ? 'taxi' : '') } : { h: aHora(x.sale), n: x.vuelta ? 'Volver al depto' : 'Ir ' + aLugar(x.a.n), u: gembed(dirDe(x.de), dirDe(x.a), x.sel && x.sel.id) });
// un dibujo pendiente no debe fallar si el mapa ya se cerró
for (const f of ['_clear', '_draw', '_redraw', '_update', '_updatePaths']) { const o = L.Canvas.prototype[f]; if (o) L.Canvas.prototype[f] = function (...a) { return this._ctx ? o.apply(this, a) : undefined; }; }
export function Lienzo({ dia, capas = {}, alto, ciudad, ubica }) {
  const el = useRef(), m = useRef(), g = useRef(), yo = useRef();
  useEffect(() => {
    const D = prepara(), rend = L.canvas({ padding: .4 });
    const M = m.current = L.map(el.current, { zoomControl: false, attributionControl: true, minZoom: 9, maxZoom: 18, renderer: rend, zoomSnap: .5, tap: true }); M.attributionControl.setPrefix(false); L.control.zoom({ position: 'bottomright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(M);
    M.createPane('tierra').style.zIndex = 200; M.createPane('teja').style.zIndex = 250; M.createPane('vias').style.zIndex = 300; const rt = L.canvas({ pane: 'tierra', padding: .4 }), rv = L.canvas({ pane: 'vias', padding: .4 });
    D.tierra.forEach(t => L.polygon(t, { renderer: rt, pane: 'tierra', stroke: true, color: '#B7C6DD', weight: 1, fillColor: '#FBFCF8', fillOpacity: 1, interactive: false }).addTo(M));
    D.rios.forEach(([w, p]) => L.polyline(p, { renderer: rt, pane: 'tierra', color: '#A9CBE6', weight: w, interactive: false }).addTo(M));
    M._v = L.layerGroup().addTo(M); D.vias.forEach(v => v.q.forEach(q => L.polyline(q, { renderer: rv, pane: 'vias', color: v.col, weight: v.c === 1002 ? 4 : 2.6, opacity: .82, dashArray: v.c === 1002 ? '8 6' : null, interactive: false }).addTo(M._v)));
    M._e = L.layerGroup().addTo(M); const est = () => { M._e.clearLayers(); const z = M.getZoom(); if (z < 13) return; const B = M.getBounds().pad(.1); D.est.forEach(s => { if (!B.contains([s[2], s[3]])) return; const c = L.circleMarker([s[2], s[3]], { renderer: rv, pane: 'vias', radius: z < 14.5 ? 3 : 5, color: '#17234A', weight: 2, fillColor: '#fff', fillOpacity: 1 }).addTo(M._e); c.bindPopup(`<b>${s[0]}</b><br><span lang="ja">${s[1]}</span><br><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s[1] + '駅')}">Google Maps</a>`); if (z >= 14.5) c.bindTooltip(s[0], { permanent: true, direction: 'right', offset: [6, 0], className: 'nomest' }); }); }; M.on('moveend', est); M._est = est;
    M.attributionControl.addAttribution('Seo-4d696b75, MLIT'); M.setView([35.68, 139.75], 11.5); g.current = L.layerGroup().addTo(M); const ro = new ResizeObserver(() => M.invalidateSize()); ro.observe(el.current);
    return () => { ro.disconnect(); M.remove(); m.current = null; };
  }, []);
  useEffect(() => { // contenido
    const M = m.current, G = g.current; if (!M) return; G.clearLayers(); const pts = [], b0 = dia && dia.base && E.bases[dia.base];
    if (dia) {
      rutasDia(dia).forEach(r => { if (r.id === 'pie' || r.id === 'taxi') L.polyline([r.a, r.b], { color: '#17234A', weight: 4, dashArray: '2 9', lineCap: 'round' }).addTo(G); else { let u = r.a; r.legs.forEach(l => { if (l.m === 'tren') { L.polyline([u, l.seq[0]], { color: '#17234A', weight: 4, dashArray: '2 9', lineCap: 'round' }).addTo(G); L.polyline(l.seq, { color: '#fff', weight: 11, opacity: .9 }).addTo(G); L.polyline(l.seq, { color: l.c, weight: 7 }).addTo(G); u = l.seq[l.seq.length - 1]; } }); L.polyline([u, r.b], { color: '#17234A', weight: 4, dashArray: '2 9', lineCap: 'round' }).addTo(G); } });
      puntosDia(dia).forEach(p => { pts.push(p.ll); L.marker(p.ll, { icon: pin(p.i, p.dep ? COL.l : COL.d, p.dep) }).addTo(G).bindPopup(`<b>${p.h} ${p.n}</b><br>${p.jp ? `<span lang="ja">${p.jp}</span><br>` : ''}<a target="_blank" rel="noopener" href="${gmaps(p)}">Abrir en Google Maps</a>`); if (p.fin) pts.push(p.fin); });
      const b = dia.base && E.bases[dia.base]; if (b) { L.marker(b, { icon: pin('家', COL.l, 1) }).addTo(G).bindPopup('<b>El depto</b>'); pts.push(b); }
    }
    if (capas.deptos) E.D.alojamientos.forEach(a => { L.marker(a.ll, { icon: pin('家', COL.l, 1) }).addTo(G).bindPopup(`<b>${a.n}</b><br><span lang="ja">${a.jp}</span>`); });
    if (capas.todo) E.D.dias.forEach(d => puntosDia(d).filter(p => !p.dep).forEach(p => { L.marker(p.ll, { icon: pin(+d.f.slice(8), d.c) }).addTo(G).bindPopup(`<b>${p.n}</b><br>${fecha(d.f)}, ${p.h}<br><a target="_blank" rel="noopener" href="${gmaps(p)}">Abrir en Google Maps</a>`); }));
    if (capas.op) E.D.dias.forEach(d => d.items.filter(i => i.t === 'voto' && !cerrado(bloque(i.id))).forEach(i => i.o.forEach(o => { if (o.ll) L.marker(o.ll, { icon: pin('?', '#6A3F93') }).addTo(G).bindPopup(`<b>${o.n}</b><br>${fecha(d.f)}<br><a href="#/b/${i.id}">Votar</a>`); })));
    const cer = dia && b0 ? pts.filter(p => Math.abs(p[1] - b0[1]) < 1.2) : pts; if (dia && cer.length) M.fitBounds(L.latLngBounds(cer).pad(.18), { animate: false, maxZoom: 15 }); M._est();
  }, [dia && dia.id, E.ver, JSON.stringify(capas)]);
  useEffect(() => { const M = m.current; if (!M || !ciudad) return; const C = { tokio: [[35.63, 139.68], [35.735, 139.83]], kioto: [[34.965, 135.66], [35.05, 135.80]], osaka: [[34.64, 135.42], [34.72, 135.54]] }[ciudad]; if (C) M.fitBounds(C, { animate: false }); }, [ciudad]);
  useEffect(() => { const M = m.current; if (!M) return; if (capas.real) { M._t = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { pane: 'teja', maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(M); M._t.on('tileerror', () => {}); M.removeLayer(M._v); } else { if (M._t) { M.removeLayer(M._t); M._t = null; } M._v.addTo(M); } }, [capas.real]);
  useEffect(() => { if (!ubica) return; const id = navigator.geolocation && navigator.geolocation.watchPosition(p => { const M = m.current; if (!M) return; const q = [p.coords.latitude, p.coords.longitude]; if (!yo.current) { yo.current = L.circleMarker(q, { radius: 9, color: '#fff', weight: 3, fillColor: '#00A3AF', fillOpacity: 1 }).addTo(M); M.setView(q, 15); } else yo.current.setLatLng(q); }, () => aviso('No se pudo leer la ubicación'), { enableHighAccuracy: true, maximumAge: 15000 }); return () => { id && navigator.geolocation.clearWatch(id); yo.current && yo.current.remove(); yo.current = null; }; }, [ubica]);
  return <div class="lienzo" ref={el} style={alto ? { height: alto } : null} role="application" aria-label="Mapa" />;
}
export const MapaDia = ({ dia }) => <div class="mapadia"><Lienzo dia={dia} /><GoogleDia d={dia} /></div>;
const GoogleDia = ({ d }) => { const P = puntosDia(d); if (P.length < 2) return null; const w = P.slice(1, -1).slice(0, 8).map(p => p.g || p.n).join('|'); return <Ext u={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(P[0].g || P[0].n)}&destination=${encodeURIComponent(P[P.length - 1].g || P[P.length - 1].n)}${w ? '&waypoints=' + encodeURIComponent(w) : ''}&travelmode=walking`} c="boton claro">Todas las paradas en Google Maps</Ext>; };
export function Mapa({ dia }) {
  const [c, sc] = useState('tokio'), [k, sk] = useState({ deptos: 1, todo: 1, op: 0, real: 0 }), [gps, sg] = useState(0), [g, sgg] = useState(0), [id, si] = useState(dia || ''), [tr, str] = useState(0); const d = E.D.dias.find(x => x.id === id), t = (n, x) => <button class={'chico' + (k[n] ? ' si' : '')} aria-pressed={!!k[n]} onClick={() => { if (n === 'real' && !k.real && navigator.onLine === false) return aviso('El mapa con calles necesita internet'); sk({ ...k, [n]: k[n] ? 0 : 1 }); }}>{x}</button>;
  const Q = { tokio: 'Tokyo', kioto: 'Kyoto', osaka: 'Osaka' }[c] || 'Tokyo', T = g && d ? tramos(d) : [], P = g && d && !T.length ? puntosDia(d).find(p => p.g) : null;
  const google = <button class={'chico' + (g ? ' si' : '')} aria-pressed={!!g} onClick={() => navigator.onLine === false && !g ? aviso('Google Maps necesita internet') : (str(0), sgg(g ? 0 : 1))}>{g ? 'Google Maps' : 'Google Maps aquí'}</button>;
  return <div class="mapap"><div class="mp-b"><div class="fichas"><div class="ftab" role="tablist" aria-label="Ciudad">{[['tokio', 'Tokio'], ['kioto', 'Kioto'], ['osaka', 'Osaka']].map(([a, b]) => <button role="tab" aria-selected={!id && c === a} class={!id && c === a ? 'si' : ''} onClick={() => { si(''); sc(''); setTimeout(() => sc(a)); }}>{b}</button>)}</div><select aria-label="Día" value={id} onChange={e => { str(0); si(e.target.value); }}><option value="">Todo el viaje</option>{E.D.dias.filter(x => x.base).map(x => <option value={x.id}>{fecha(x.f, 1)}: {x.n}</option>)}</select></div>
    {g ? <div class="fila2 trm">{google}{T.length ? <select aria-label="Traslado" value={tr} onChange={e => str(+e.target.value)}>{T.map((x, i) => <option value={i}>{x.h} {x.n}</option>)}</select> : <span>{d ? 'Ese día todavía no tiene traslados.' : 'Elijan un día para ver sus rutas.'}</span>}</div> : <div class="fila2">{!id && t('todo', 'Lo acordado')}{!id && t('op', 'Por votar')}{t('real', 'Calles (con internet)')}<button class={'chico' + (gps ? ' si' : '')} onClick={() => sg(gps ? 0 : 1)}><Ic n="gps" s={18} />Dónde estoy</button>{google}</div>}</div>
    {g ? <MapaG t="Google Maps" u={T.length ? (T[tr] || T[0]).u : `https://maps.google.com/maps?q=${encodeURIComponent(P ? P.g : Q)}&z=${P ? 14 : 12}&hl=es&output=embed`} /> : <Lienzo dia={d} capas={d ? { real: k.real } : k} ciudad={d ? '' : c} ubica={gps} />}</div>;
}
