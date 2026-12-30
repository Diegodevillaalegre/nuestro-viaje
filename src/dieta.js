// Dieta: qué come del mar una de las dos personas, y cómo eso cambia textos, avisos y tarjetas. Nunca toca votos ni acuerdos.
// Niveles: 2 quiere, 1 dispuesta, 0 no. Cosas: c caldo de pescado, a atún, p otros pescados, m mariscos.
export const COSAS = ['c', 'a', 'p', 'm'];
export const valida = v => v && typeof v === 'object' && COSAS.every(k => [0, 1, 2].includes(v[k])) ? { c: v.c, a: v.a, p: v.p, m: v.m } : null;

// q dice qué hay que aceptar para comer ahí: letras juntas, todas; "/" separa alternativas; "~" al final, siempre queda algo si preguntan.
// Devuelve 2 sí, 1 si hace falta, 0 no, -1 con cuidado; null si todavía no elige y hace falta saberlo.
export function vale(q, D) {
  if (!q) return 2;
  const A = q.replace('~', '').split('/'); if (A.includes('')) return 2;
  if (!D) return null;
  return Math.max(...A.map(a => Math.min(...[...a].map(k => D[k])))) || (q.endsWith('~') ? -1 : 0);
}
const PQ = { 'c/a/p/m~': 'Casi todo lleva pescado o su caldo', 'a/p/m~': 'Casi todo es pescado o mariscos', 'a/p/m': 'Es pescado y mariscos', pm: 'Lleva pescado o mariscos' };
const NOM = { c: 'caldo de pescado', a: 'atún', p: 'pescado', m: 'mariscos' };
export const porque = q => PQ[q] || (q.endsWith('~') ? 'Puede llevar ' : 'Lleva ') + lista([...q.replace('~', '')].filter(k => NOM[k]).map(k => NOM[k]));
export const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1];

const grupos = (D, N) => [2, 1, 0].map(n => N.filter(x => D[x[0]] === n).map(x => x[1]));
const enEs = D => [...(D.a === D.p ? [['p', 'pescado']] : [['a', 'atún'], ['p', 'otros pescados']]), ['m', 'mariscos'], ['c', 'caldo de pescado']];
const ni = l => lista(l).replace(/ y ([^,]*)$/, ' ni $1');
export function frase(D) {
  if (!D) return 'todavía no la elige'; const [s, q, n] = grupos(D, enEs(D));
  return [s.length && 'sí a ' + lista(s), q.length && 'si hace falta, ' + lista(q), n.length && 'no a ' + ni(n)].filter(Boolean).join('; ');
}
export function nombre(D) {
  const t = n => COSAS.every(k => D[k] === n), pieza = D.a + D.p + D.m;
  return t(0) ? 'Vegetariana, nada del mar' : t(2) ? 'Con pescado, mariscos y caldos' : t(1) ? 'Vegetariana flexible' : pieza ? D.c ? 'Con algo del mar' : 'Con algo del mar, sin caldos' : D.c === 2 ? 'Vegetariana, con caldo de pescado' : 'Vegetariana; el caldo, si hace falta';
}

/* ---------- textos que dependen de la dieta: [[q|sí|si hace falta|no|sin elegir]] y [[=]] para el resumen ---------- */
const MARCA = /\[\[([a-z/~]*)\|([^|\]]*)\|([^|\]]*)\|([^|\]]*)\|([^|\]]*)\]\]/g;
const pone = (s, D) => s.includes('[[') ? s.replace(/\[\[=\]\]/g, D ? frase(D) : 'lo del mar, por definir').replace(MARCA, (_, q, si, me, no, x) => { const v = vale(q, D); return v === null ? x : v === 2 ? si : v === 1 ? me : no; }) : s;
const anda = (x, D) => { // copia solo las ramas que cambian
  if (typeof x === 'string') return pone(x, D);
  if (Array.isArray(x)) { let y = x; x.forEach((v, i) => { const w = anda(v, D); if (w !== v) { if (y === x) y = [...x]; y[i] = w; } }); return y; }
  if (x && typeof x === 'object') { let y = x; for (const k in x) { const w = anda(x[k], D); if (w !== x[k]) { if (y === x) y = { ...x }; y[k] = w; } } return y; }
  return x;
};
export function resuelve(crudo, D) {
  const y = { ...crudo }; for (const k in y) if (k !== 'rail' && k !== 'geo') y[k] = anda(y[k], D);
  if (y.tarjetas) y.tarjetas = y.tarjetas.map(t => t.dieta ? { ...t, ...tarjeta(D) } : t);
  return y;
}

/* ---------- tarjeta para mostrar en el restorán ---------- */
export function tarjeta(D) { // sin elegir, muestra la versión más estricta
  const d = D || { c: 0, a: 0, p: 0, m: 0 }, u = d.a === d.p;
  const J = [...(u ? [['p', '魚']] : [['a', 'まぐろ（ツナ）'], ['p', 'まぐろ以外の魚']]), ['m', 'えび・かに・いか・たこ・貝'], ['c', 'かつおだしなど魚のだし']];
  const S = [...(u ? [['p', 'pescado']] : [['a', 'atún'], ['p', 'pescados que no sean atún']]), ['m', 'mariscos'], ['c', 'caldo de pescado']];
  const [js, jq, jn] = grupos(d, J), [es, eq, en] = grupos(d, S);
  return {
    sin: !D,
    j: ['私は【豚肉・牛肉・鶏肉】など、肉を食べられません。', '肉のスープやエキス（豚骨、鶏ガラ、ビーフ、コンソメ）、ラードも食べられません。',
      ...(jn.length ? [`【${jn.join('、')}】も食べられません。`] : []), ...(jq.length ? [`【${jq.join('、')}】は、できれば避けたいのですが、ほかになければ大丈夫です。`] : []),
      `${[...js, '昆布だし', '豆腐', '卵', '乳製品', '野菜'].join('、')}は大丈夫です。`, '食べられる料理はありますか？どうぞよろしくお願いします。'],
    e: `No puedo comer carne de cerdo, vacuno ni pollo, ni sus caldos o extractos, ni manteca.${en.length ? ` Tampoco ${ni(en)}.` : ''}${eq.length ? ` Prefiero evitar ${lista(eq)}, pero está bien si no hay otra cosa.` : ''} Sí puedo comer ${lista([...es, 'caldo de alga kombu', 'tofu', 'huevo', 'lácteos', 'verduras'])}. ¿Hay algún plato que pueda comer? Muchas gracias.`,
  };
}
