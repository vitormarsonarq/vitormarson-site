// Desenhos do projeto conceitual FORME (planta, formação da malha, módulos), por idioma.
// Uso: node tools/forme-drawings.mjs <pasta-saida>  → gera HTML; as capturas em PNG ficam em public/img/forme/
import { writeFileSync } from 'node:fs';
const OUT = process.argv[2];
const INK = '#1E2B2F', MUT = '#55666A', OAK = '#E3C49A', OAKL = '#B98F57', MET = '#7C8688', CL = ['#CFC6B6', '#8C8B78', '#EAE3D6', '#5F6254'];
const TX = {
  en: { fit: 'Fitting', stock: 'Stock', desk: 'Checkout', table: 'Central display', rail: 'Hanging', open: 'Open frontage', gal: 'existing indoor gallery', dec: '.',
    form: [['1. Module', '2.00 × 2.00 × 3.00 m'], ['2. Repetition', 'one bay after another'], ['3. System', '4 × 3 = 12 modules, 48 m²']],
    mods: [['M01', 'Hanging', 'suspended rail'], ['M02', 'Shelving', 'shelves, accessories'], ['M03', 'Fitting', 'fabric curtain'], ['M04', 'Service', 'counter and checkout']] },
  pt: { fit: 'Provador', stock: 'Estoque', desk: 'Caixa', table: 'Mesa central', rail: 'Arara', open: 'Frente aberta', gal: 'galeria interna existente', dec: ',',
    form: [['1. Módulo', '2,00 × 2,00 × 3,00 m'], ['2. Repetição', 'um vão depois do outro'], ['3. Sistema', '4 × 3 = 12 módulos, 48 m²']],
    mods: [['M01', 'Arara', 'cabideiro suspenso'], ['M02', 'Prateleiras', 'peças e acessórios'], ['M03', 'Provador', 'cortina de tecido'], ['M04', 'Atendimento', 'balcão e caixa']] },
};
const line = (a, b, c, d, s = INK, w = 1.5, x = '') => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}" ${x}/>`;
const text = (x, y, t, sz = 15, f = INK, an = 'middle', x2 = '') => `<text x="${x}" y="${y}" font-size="${sz}" fill="${f}" text-anchor="${an}" ${x2}>${t}</text>`;

function plan(T) {
  const K = 100, X = (m) => 150 + m * K, Y = (m) => 150 + m * K;
  const n = (v) => v.toFixed(2).replace('.', T.dec);
  const rect = (x, y, w, h, f, s = INK, sw = 1.5) => `<rect x="${X(x)}" y="${Y(y)}" width="${w * K}" height="${h * K}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const tick = (x, y) => line(x - 5, y + 5, x + 5, y - 5, INK, 2);
  const dimH = (a, b, y, lab) => line(X(a), y, X(b), y, MUT, 1) + tick(X(a), y) + tick(X(b), y) + text((X(a) + X(b)) / 2, y - 8, lab, 16);
  const dimV = (a, b, x, lab) => line(x, Y(a), x, Y(b), MUT, 1) + tick(x, Y(a)) + tick(x, Y(b)) + text(x - 9, (Y(a) + Y(b)) / 2, lab, 16, INK, 'middle', `transform="rotate(-90 ${x - 9} ${(Y(a) + Y(b)) / 2})"`);
  let s = rect(0, 0, 8, 6, '#F6F2EA', 'none', 0);
  // malha
  for (let i = 0; i <= 4; i++) { s += line(X(i * 2), 48, X(i * 2), Y(6), '#B9C1BE', 1, 'stroke-dasharray="6 5"'); s += `<circle cx="${X(i * 2)}" cy="30" r="17" fill="#fff" stroke="${INK}"/>` + text(X(i * 2), 36, 'ABCDE'[i], 16); }
  for (let j = 0; j <= 3; j++) { s += line(52, Y(j * 2), X(8), Y(j * 2), '#B9C1BE', 1, 'stroke-dasharray="6 5"'); s += `<circle cx="32" cy="${Y(j * 2)}" r="17" fill="#fff" stroke="${INK}"/>` + text(32, Y(j * 2) + 6, j + 1, 16); }
  s += dimH(0, 8, 76, n(8) + ' m'); for (let i = 0; i < 4; i++) s += dimH(i * 2, i * 2 + 2, 112, n(2));
  for (let j = 0; j < 3; j++) s += dimV(j * 2, j * 2 + 2, 112, n(2));
  s += line(X(8) + 40, Y(0), X(8) + 40, Y(6), MUT, 1) + tick(X(8) + 40, Y(0)) + tick(X(8) + 40, Y(6)) + text(X(8) + 62, Y(3), n(6) + ' m', 16, INK, 'middle', `transform="rotate(-90 ${X(8) + 62} ${Y(3)})"`);
  // paredes
  const wall = (a, b, c, d) => line(X(a), Y(b), X(c), Y(d), INK, 6);
  s += wall(0, 0, 8, 0) + wall(0, 0, 0, 2) + wall(8, 0, 8, 2) + wall(2, 0, 2, 2) + wall(4, 0, 4, 2) + wall(6, 0, 6, 2) + wall(4, 2, 4.2, 2) + wall(5.1, 2, 6, 2);
  // porta do estoque (0,90)
  s += line(X(4.2), Y(2), X(4.2), Y(1.1), INK, 2) + `<path d="M${X(4.2)} ${Y(1.1)} A90 90 0 0 1 ${X(5.1)} ${Y(2)}" fill="none" stroke="${MUT}"/>`;
  // cortinas
  for (const a of [0.1, 2.1]) { let d = `M${X(a)} ${Y(2)}`; for (let k = 0; k < 18; k++) d += ` q5 ${k % 2 ? 12 : -12} 10 0`; s += `<path d="${d}" fill="none" stroke="${OAKL}" stroke-width="2.5"/>`; }
  // provadores
  s += rect(0.12, 0.1, 0.9, 0.3, OAK) + rect(2.12, 0.1, 0.9, 0.3, OAK);
  for (const c of [1, 3]) { s += `<circle cx="${X(c)}" cy="${Y(1.2)}" r="75" fill="none" stroke="${MUT}" stroke-dasharray="5 5"/>` + text(X(c), Y(1.1), `${T.fit} ${c === 1 ? '01' : '02'}`, 16) + text(X(c), Y(1.32), `${T.dec === '.' ? '4.0' : '4,0'} m²`, 14, MUT); }
  s += text(X(1), Y(1.55), `Ø ${n(1.5)}`, 13, MUT) + text(X(3), Y(1.55), `Ø ${n(1.5)}`, 13, MUT);
  // estoque
  s += rect(4.1, 0.1, 1.8, 0.45, '#D6D9D5') + text(X(5.2), Y(0.95), T.stock, 16) + text(X(5.2), Y(1.17), `${T.dec === '.' ? '4.0' : '4,0'} m²`, 14, MUT);
  // caixa, com passagem de 0,90
  s += rect(6.95, 1.1, 1.02, 0.5, OAK) + text(X(7.46), Y(1.41), T.desk, 15) + `<circle cx="${X(7.45)}" cy="${Y(0.65)}" r="22" fill="#D6D9D5" stroke="${INK}"/>`;
  s += line(X(6.05), Y(1.35), X(6.95), Y(1.35), MUT, 1) + tick(X(6.05), Y(1.35)) + tick(X(6.95), Y(1.35)) + text(X(6.5), Y(1.28), n(0.9), 14);
  // araras
  for (const x of [0.15, 7.25]) { s += rect(x, 2.4, 0.6, 3.3, 'none', MET, 2); s += line(X(x + 0.3), Y(2.4), X(x + 0.3), Y(5.7), MET, 3); for (let k = 0; k < 30; k++) s += `<rect x="${X(x + 0.06)}" y="${Y(2.46) + k * 10.7}" width="48" height="5" rx="2" fill="${CL[k % 4]}"/>`; }
  s += text(X(0.98), Y(3.2), T.rail, 14, MUT, 'middle', `transform="rotate(-90 ${X(0.98)} ${Y(3.2)})"`) + text(X(7.07), Y(3.2), T.rail, 14, MUT, 'middle', `transform="rotate(-90 ${X(7.07)} ${Y(3.2)})"`);
  // mesa
  s += rect(2.6, 3.5, 2.8, 1, OAK) + text(X(4), Y(3.38), T.table, 16);
  [[2.8, 0], [4.35, 1], [4.85, 3]].forEach(([x, c]) => { s += rect(x, 3.75, 0.4, 0.5, CL[c], INK, 1); });
  s += `<circle cx="${X(3.75)}" cy="${Y(4)}" r="20" fill="#A9B58C" stroke="${INK}"/>`;
  s += dimH(0.75, 2.6, Y(5), n(1.85)) + dimH(2.6, 5.4, Y(5), n(2.8)) + dimH(5.4, 7.25, Y(5), n(1.85));
  // pilares
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 3; j++) { if (i === 2 && j === 2) continue; s += `<rect x="${X(i * 2) - 6}" y="${Y(j * 2) - 6}" width="12" height="12" fill="${INK}"/>`; }
  // acessos pelos dois vãos centrais
  for (const x of [3, 5]) s += line(X(x), Y(6.45), X(x), Y(5.55), '#3F8A63', 2.5) + `<path d="M${X(x) - 8} ${Y(5.6)} L${X(x)} ${Y(5.42)} L${X(x) + 8} ${Y(5.6)}z" fill="#3F8A63"/>`;
  s += text(X(4), Y(6.72), `${T.open} · ${T.gal}`, 16, MUT);
  // escala
  s += `<rect x="${X(0)}" y="${Y(6.6)}" width="100" height="7" fill="${INK}"/><rect x="${X(1)}" y="${Y(6.6)}" width="100" height="7" fill="#fff" stroke="${INK}"/>` + ['0', '1', '2 m'].map((t, k) => text(X(k), Y(6.9), t, 14)).join('');
  return [1040, 870, s];
}

// isométrica: x → direita-baixo, y → esquerda-baixo, z → cima
const iso = (ox, oy, k) => (x, y, z) => [ox + (x - y) * k * 0.866, oy + (x + y) * k * 0.5 - z * k];
const L = (P, a, b, s, w) => line(...P(...a), ...P(...b), s, w);
const poly = (P, pts, f, s = INK, w = 1.2, o = 1) => `<polygon points="${pts.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" fill-opacity="${o}"/>`;
function frame(P, nx, ny, part = 'all', w = 4) {
  let s = '';
  const c = part === 'back' ? MET : INK;
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
    const front = i === nx || j === ny;
    if (part === 'all' || (part === 'front') === front) s += L(P, [2 * i, 2 * j, 0], [2 * i, 2 * j, 3], c, w);
  }
  for (let i = 0; i <= nx; i++) if (part === 'all' || (part === 'front') === (i === nx)) s += L(P, [2 * i, 0, 3], [2 * i, 2 * ny, 3], c, w);
  for (let j = 0; j <= ny; j++) if (part === 'all' || (part === 'front') === (j === ny)) s += L(P, [0, 2 * j, 3], [2 * nx, 2 * j, 3], c, w);
  return s;
}
const floor = (P, nx, ny) => poly(P, [[0, 0, 0], [2 * nx, 0, 0], [2 * nx, 2 * ny, 0], [0, 2 * ny, 0]], '#F1ECE1', '#D9DED9');
function formation(T) {
  let s = '';
  [[170, 250, 42, 1, 1], [470, 225, 30, 3, 1], [920, 170, 27, 4, 3]].forEach(([x, y, k, a, b], i) => {
    const P = iso(x, y, k); s += floor(P, a, b) + frame(P, a, b, 'all', i === 2 ? 2.2 : 3);
    const cx = [170, 520, 944][i]; s += text(cx, 440, T.form[i][0], 22) + text(cx, 468, T.form[i][1], 17, MUT);
  });
  return [1200, 500, s];
}
const box = (P, x, y, z, a, b, c, f) => poly(P, [[x, y, z + c], [x + a, y, z + c], [x + a, y + b, z + c], [x, y + b, z + c]], f) + poly(P, [[x + a, y, z], [x + a, y + b, z], [x + a, y + b, z + c], [x + a, y, z + c]], f, INK, 1.2) + poly(P, [[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + c], [x, y + b, z + c]], f);
function modules(T) {
  let s = '';
  for (let i = 0; i < 4; i++) {
    const cx = 160 + i * 293, P = iso(cx, 215, 58);
    s += floor(P, 1, 1) + frame(P, 1, 1, 'back', 3);
    if (i === 0) { s += L(P, [0, 1, 2], [2, 1, 2], MET, 5); for (let k = 0; k < 9; k++) { const x = 0.25 + k * 0.18; s += poly(P, [[x, 0.72, 0.95], [x, 1.28, 0.95], [x, 1.24, 1.82], [x, 1, 1.95], [x, 0.76, 1.82]], CL[k % 4]); } }
    if (i === 1) for (const z of [0.5, 1.15, 1.8]) { s += box(P, 0.1, 0.5, z, 1.8, 0.9, 0.06, OAK); s += box(P, 0.35, 0.75, z + 0.06, 0.45, 0.4, 0.16, CL[0]) + box(P, 1.1, 0.75, z + 0.06, 0.45, 0.4, 0.12, CL[3]); }
    if (i === 2) { s += poly(P, [[2, 0, 0.05], [2, 2, 0.05], [2, 2, 2.6], [2, 0, 2.6]], '#E9E0CF') + poly(P, [[0, 2, 0.05], [2, 2, 0.05], [2, 2, 2.6], [0, 2, 2.6]], '#DDD2BD'); for (let k = 1; k < 10; k++) s += L(P, [2, k * 0.2, 0.05], [2, k * 0.2, 2.6], '#C6B99F', 1.4) + L(P, [k * 0.2, 2, 0.05], [k * 0.2, 2, 2.6], '#BCAE92', 1.4); }
    if (i === 3) { s += box(P, 0.3, 0.8, 0, 1.4, 0.6, 1, OAK) + box(P, 1, 0.95, 1, 0.08, 0.35, 0.28, INK); }
    s += frame(P, 1, 1, 'front', 4);
    s += text(cx, 390, `${T.mods[i][0]} · ${T.mods[i][1]}`, 21) + text(cx, 417, T.mods[i][2], 17, MUT);
  }
  return [1200, 445, s];
}
for (const l of ['en', 'pt']) for (const [k, f] of Object.entries({ plan, formation, modules })) {
  const [w, h, s] = f(TX[l]);
  writeFileSync(`${OUT}/${k}-${l}.html`, `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/fonts/fonts.css"><style>body{margin:0;background:#fff}text{font-family:"DM Sans",sans-serif}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${s}</svg>`);
  console.log(`${k}-${l} ${w} ${h}`);
}
