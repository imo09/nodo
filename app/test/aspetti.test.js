// Aspetti: le variabili di style.css vengono da docs/mock-0.3/temi.json e i testi restano leggibili (almeno 4,5:1).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const CSS = fs.readFileSync(path.join(__dirname, '..', 'src', 'style.css'), 'utf8');
const TEMI = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'mock-0.3', 'temi.json'), 'utf8'));
const variabili = nome => Object.fromEntries([...CSS.match(new RegExp(`\\[data-aspetto="${nome}"\\] \\{([^}]*)\\}`))[1].matchAll(/--([\w-]+):([^;]+);/g)].map(m => [m[1], m[2]]));
const luce = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contrasto = (a, b) => { const [x, y] = [luce(a), luce(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const nome of ['bosco', 'notte', 'gomitolo']) test(`${nome}: valori di temi.json e contrasti`, () => {
  const v = variabili(nome), t = TEMI[nome];
  const uguali = { bg: 'bg', ca: 'pan', cp: 'pan2', li: 'bordo', ll: 'riga', tx: 'tx', mu: 'mu', v: 'acc', vt: 'accT', vf: 'accF', vl: 'ramo', punto: 'punto', filone: 'filone', o: 'oro', ot: 'oroT', se: 'seg', in: 'btn1', it: 'btn1Tx', testata: 'testata', 'testata-tx': 'testataTx' };
  for (const [a, b] of Object.entries(uguali)) assert.equal(v[a], t[b], a);
  assert.deepEqual([v.sa, v.sb, v.sc, Number(v.sw)], [t.logo.a, t.logo.b, t.logo.c, t.logo.w]);
  const coppie = [['it', 'in'], ['testata-tx', 'testata'], ['vt', 'vf'], ['ot', 'of'], ['t2', 'af'], ['t2', 'se'], ['mu', 'se'], ['mu', 'vf'], ['bg', 'tx']];
  for (const fondo of ['bg', 'ca', 'cp']) for (const testo of ['tx', 't2', 'mu', 'vt', 'ot', 'r']) coppie.push([testo, fondo]);
  for (let i = 1; i <= 9; i++) { assert.equal(v['k' + i], t.cat[i - 1]); assert.equal(v[`k${i}b`], t.catF[i - 1]); coppie.push(['k' + i, `k${i}b`]); }
  for (const [a, b] of coppie) assert.ok(contrasto(v[a], v[b]) >= 4.5, `${a} su ${b}: ${contrasto(v[a], v[b]).toFixed(2)}`);
});
