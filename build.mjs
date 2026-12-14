// Gera o site em dist/ a partir de src/. Sem dependências: `node build.mjs`.
import { mkdirSync, rmSync, cpSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { site, ui, path as career, education, projects } from './src/content.mjs';

const OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync('public', OUT, { recursive: true });
cpSync('src/styles.css', join(OUT, 'styles.css'));
const CSSV = createHash('md5').update(readFileSync('src/styles.css')).digest('hex').slice(0, 8);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// URL (sem barra inicial) de cada página, por idioma
const homeUrl = (l) => (l === 'en' ? '' : 'pt/');
const projUrl = (p, l) => `${homeUrl(l)}${ui[l].workPath}/${p.slug[l]}/`;
const CAT_PATH = { en: { arch: 'architecture', brand: 'design-branding' }, pt: { arch: 'arquitetura', brand: 'design-branding' } };
const catUrl = (cat, l) => `${homeUrl(l)}${CAT_PATH[l][cat]}/`;
const inCat = (cat) => projects.filter((p) => p.cat === cat);
// capa: um caminho, ou um por idioma ({ en, pt }) quando a imagem tem texto
const cov = (p, l) => (typeof p.cover === 'string' ? p.cover : p.cover[l]);
const numOf = (p) => String(inCat(p.cat).indexOf(p) + 1).padStart(2, '0');

const art = `<svg class="art" viewBox="0 0 480 288" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect fill="var(--mint)" width="480" height="288"/><polygon fill="var(--logo-green)" points="32,72 192,72 112,240"/><rect fill="var(--logo-slate)" x="208" y="96" width="48" height="144"/><polygon fill="var(--logo-ochre)" points="272,96 368,96 320,192"/><rect fill="var(--logo-slate)" x="384" y="16" width="48" height="224"/><rect fill="var(--ink)" x="16" y="245" width="448" height="3"/></svg>`;

function layout({ l, url, altUrl, title, desc, body, image }) {
  const T = ui[l];
  const depth = url.split('/').filter(Boolean).length;
  const r = '../'.repeat(depth) || './';
  const o = T.other;
  const abs = (u) => `${site.domain}/${u}`;
  return `<!doctype html>
<html lang="${T.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${abs(url)}">
<link rel="alternate" hreflang="${T.lang}" href="${abs(url)}">
<link rel="alternate" hreflang="${ui[o].lang}" href="${abs(altUrl)}">
<link rel="alternate" hreflang="x-default" href="${abs(l === 'en' ? url : altUrl)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${abs(url)}">
${image ? `<meta property="og:image" content="${abs(image)}">` : ''}
<link rel="icon" href="${r}logo/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${r}fonts/fonts.css">
<link rel="stylesheet" href="${r}styles.css?v=${CSSV}">
</head>
<body>
<a class="skip" href="#main">${l === 'en' ? 'Skip to content' : 'Pular para o conteúdo'}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="${r}${homeUrl(l)}"><img src="${r}logo/horizontal.svg" alt="Vitor Marson — ${esc(T.footer)}" width="218" height="64"></a>
  <nav aria-label="${l === 'en' ? 'Main' : 'Principal'}">
    <a href="${r}${catUrl('arch', l)}">${T.nav.arch}</a>
    <a href="${r}${catUrl('brand', l)}">${T.nav.brand}</a>
    <a href="${r}${homeUrl(l)}#about">${T.nav.about}</a>
    <a href="${r}${homeUrl(l)}#contact">${T.nav.contact}</a>
    <a class="lang" href="${r}${altUrl}" hreflang="${ui[o].lang}" lang="${ui[o].lang}" title="${T.otherName}">${T.otherLabel}</a>
  </nav>
</div></header>
<main id="main">
${body(r)}
</main>
<footer class="foot"><div class="wrap">
  <span class="wordmark">vitor marson</span>
  <span>${esc(T.footer)} · Berlin</span>
  <span><a href="mailto:${site.email}">${site.email}</a> · <a href="${site.linkedin}" rel="me">LinkedIn</a></span>
  <span class="legal"><a href="${r}impressum/">Impressum</a> · <a href="${r}datenschutz/">${l === 'en' ? 'Privacy' : 'Privacidade'}</a></span>
</div></footer>
</body>
</html>`;
}

function card(p, l, r, feature = false) {
  const tag = p.cat === 'brand' ? 'Design & branding' : (l === 'en' ? 'Architecture' : 'Arquitetura');
  return `<a class="card${feature ? ' feature' : ''}" href="${r}${projUrl(p, l)}">
      <div class="thumb${p.coverContain ? ' contain' : ''}${p.coverDark ? ' dark' : ''}"${p.coverBg ? ` style="background:${p.coverBg}"` : ''}>${img(r, cov(p, l), p.coverAlt[l])}<span class="cat cat-${p.cat}">${tag}</span></div>
      <div class="card-text"><span class="num">${numOf(p)}</span><div>
        <h3>${esc(p.title[l])}</h3><p class="kind">${esc(p.kind[l])}</p><p class="sum">${esc(p.summary[l])}</p></div></div>
    </a>`;
}

function catPage(cat, l) {
  const T = ui[l], P = T.pf, S = cat === 'arch' ? P.arch : P.brand;
  const other = cat === 'arch' ? 'brand' : 'arch', O = cat === 'arch' ? P.brand : P.arch;
  const body = (r) => `
<section class="wrap pf-hero pf-${cat}">
  <p class="label">${esc(S.label)}</p>
  <h1 class="display">${esc(S.title)}</h1>
  <p class="lede">${esc(S.text)}</p>
</section>
<section class="wrap block pf-sec">
  <div class="grid">
    ${inCat(cat).map((p) => card(p, l, r)).join('\n    ')}
  </div>${cat === 'brand' ? `\n  <div class="note pf-note"><p class="label">${esc(P.eduki[0])}</p><p class="tx">${esc(P.eduki[1])}</p></div>` : ''}
</section>
<a class="next wrap" href="${r}${catUrl(other, l)}"><span class="label">${esc(P.otherLabel)}</span><span class="h3">${esc(O.title)} →</span></a>`;
  return layout({ l, url: catUrl(cat, l), altUrl: catUrl(cat, T.other), title: `${S.title} — Vitor Marson Silva`, desc: S.text, body, image: cov(inCat(cat)[0], l) });
}

const img = (r, src, alt, cls = '') => `<img class="${cls}" src="${r}${src}" alt="${esc(alt)}" loading="lazy" decoding="async">`;

// projetos em destaque na página inicial (ids de content.mjs)
const FEATURED = ['forme', 'cplus', 'baronesa'];

function home(l) {
  const T = ui[l];
  const body = (r) => `
<section class="hero wrap">
  <div class="hero-text">
    <p class="label">${esc(T.hero.label)}</p>
    <h1 class="display">${esc(T.hero.title)}</h1>
    <p class="lede">${esc(T.hero.lede)}</p>
    <p class="cap place">${esc(T.hero.place)}</p>
    <p class="ctas"><a class="btn" href="${r}${catUrl('arch', l)}">${esc(T.pf.arch.title)} →</a> <a class="btn" href="${r}${catUrl('brand', l)}">${esc(T.pf.brand.title)} →</a></p>
  </div>
  <figure class="hero-photo"><div class="hero-art"><a href="${r}${projUrl(projects.find((p) => p.id === 'horiba'), l)}"><img src="${r}img/horiba/horiba-capa.jpg" alt="${esc(T.hero.coverAlt)}" width="1684" height="1263"></a><div class="diag"></div></div><figcaption class="cap">${esc(T.hero.coverCap)}</figcaption></figure>
</section>

<section id="work" class="wrap block featured">
  <p class="label">${esc(T.workLabel)}</p>
  <h2 class="h2">${esc(T.featTitle)}</h2>
  <div class="grid">
    ${FEATURED.map((id) => card(projects.find((p) => p.id === id), l, r)).join('\n    ')}
  </div>
</section>

<section class="wrap figs" aria-label="${l === 'en' ? 'In numbers' : 'Em números'}">
  ${T.figs.map(([n, s], i) => `<div${i === 0 ? ' class="o"' : ''}><b>${esc(n)}</b><span>${esc(s)}</span></div>`).join('')}
</section>

<section class="wrap block">
  <h2 class="h2">${esc(T.workTitle)}</h2>
  <div class="switch doors">
    ${['arch', 'brand'].map((c, k) => { const S = c === 'arch' ? T.pf.arch : T.pf.brand; return `<a href="${r}${catUrl(c, l)}" class="sw sw-${c}"><span class="label">${k ? 'B' : 'A'}</span><b>${esc(S.title)} →</b><small>${esc(S.text)}</small><small class="count">${inCat(c).length} ${l === 'en' ? 'projects' : 'projetos'}</small></a>`; }).join('\n    ')}
  </div>
</section>

<section id="about" class="wrap block about">
  <div>
    <p class="label">${esc(T.aboutLabel)}</p>
    <h2 class="h2">${esc(T.aboutTitle)}</h2>
    <figure class="about-photo"><img src="${r}img/community-presentation.jpg" alt="${esc(T.hero.photoAlt)}" width="1494" height="960" loading="lazy" decoding="async"><figcaption class="cap">${esc(T.hero.photoCap)}</figcaption></figure>
    ${T.about.map((p) => `<p class="tx">${esc(p)}</p>`).join('\n    ')}
    <p class="label sub">${esc(T.skillsLabel)}</p>
    <div class="tags">${T.skills.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
  </div>
  <div>
    <p class="label sub">${esc(T.pathLabel)}</p>
    <ul class="idx">${career.map((c) => `<li><b>${c.years}</b><span>${esc(c[l][0])}<small>${esc(c[l][1])}</small></span><i>${esc(c[l][2])}</i></li>`).join('')}</ul>
    <p class="label sub">${esc(T.eduLabel)}</p>
    <ul class="idx">${education.map((c) => `<li><b>${c.years}</b><span>${esc(c[l][0])}<small>${esc(c[l][1])}</small></span><i></i></li>`).join('')}</ul>
  </div>
  <div class="toolbox">
    <p class="label sub">${esc(T.toolsLabel)}</p>
    <div class="toolset">
      ${T.tools.map(([k, v]) => `<div class="toolgrp"><p class="tl">${esc(k)}</p><div class="tags">${v.split(' · ').map((x) => `<span class="tag tool">${esc(x)}</span>`).join('')}</div></div>`).join('\n      ')}
      <div class="toolgrp"><p class="tl">${esc(T.langsLabel)}</p><div class="tags">${T.langs.split(' · ').map((x) => `<span class="tag lang">${esc(x)}</span>`).join('')}</div></div>
    </div>
  </div>
</section>

<section id="contact" class="wrap block">
  <div class="contact">
    <div>
      <p class="label">${esc(T.contactLabel)}</p>
      <h2 class="h2">${esc(T.contactTitle)}</h2>
      <p class="tx">${esc(T.contactText)}</p>
      <p class="ctas"><a class="btn" href="mailto:${site.email}">${site.email}</a> <a class="btn ghost" href="${site.linkedin}" rel="me">LinkedIn</a></p>
      <p class="cap">${esc(T.contactPlace)}</p>
    </div>
    <img class="logo" src="${r}logo/stacked.svg" alt="" width="220">
  </div>
</section>`;
  return layout({ l, url: homeUrl(l), altUrl: homeUrl(T.other), title: T.metaTitle, desc: T.metaDesc, body, image: 'img/horiba/horiba-final-01.jpg' });
}

const FACTS = { client: ['Client', 'Cliente'], location: ['Location', 'Local'], year: ['Year', 'Ano'], area: ['Area', 'Área'], type: ['Type', 'Tipo'], role: ['My role', 'Meu papel'], team: ['Team', 'Equipe'], status: ['Status', 'Situação'] };
const STEPS = { brief: ['Brief', 'Briefing'], concept: ['Concept', 'Conceito'], project: ['Project', 'Projeto'], result: ['Result', 'Resultado'], ai: ['AI workflow', 'Processo com IA'] };
const li = (l) => (l === 'en' ? 0 : 1);

function block(b, l, r) {
  const fig = (it, cls = '') => `<figure class="${cls}"><div class="frame${it.contain ? ' contain' : ''}"${it.bg ? ` style="background:${it.bg};border-color:${it.bg}"` : ''}>${img(r, typeof it.src === 'string' ? it.src : it.src[l], it.alt[l])}</div>${it.cap ? `<figcaption class="cap">${esc(it.cap[l])}</figcaption>` : ''}</figure>`;
  switch (b.type) {
    case 'text': return `<div class="pblock text"><p class="label">${esc(b.label[l])}</p><h2 class="h3">${esc(b.title[l])}</h2>${b.body[l].map((p) => `<p class="tx">${esc(p)}</p>`).join('')}</div>`;
    case 'img': return fig(b, 'pblock');
    case 'pair': return `<div class="pblock pair${b.dark ? ' dark' : ''}${b.tall ? ' tall' : ''}">${b.items.map((it) => fig(it)).join('')}</div>`;
    case 'quote': return `<blockquote class="pblock quote"><b>${esc(b.who[l])}</b>“${esc(b.text[l])}”</blockquote>`;
    case 'step': return `<section class="pblock step"><div class="step-head"><span class="num">${String(b.n).padStart(2, '0')}</span><p class="label">${STEPS[b.key][li(l)]}</p></div><div class="step-body"><h2 class="h3">${esc(b.title[l])}</h2>${b.body[l].map((x) => `<p class="tx">${esc(x)}</p>`).join('')}</div></section>`;
    case 'note': return `<div class="pblock note"><p class="label">${esc(b.label[l])}</p><p class="tx">${esc(b.text[l])}</p></div>`;
  }
  throw new Error(`bloco desconhecido: ${b.type}`);
}

function projectPage(p, i, l) {
  const T = ui[l];
  const list = inCat(p.cat);
  const next = list[(list.indexOf(p) + 1) % list.length];
  const body = (r) => `
<article>
  <section class="popen wrap">
    <div class="pcard">
      <a class="back" href="${r}${catUrl(p.cat, l)}">← ${esc(p.cat === 'arch' ? T.pf.arch.title : T.pf.brand.title)}</a>
      <span class="num">${numOf(p)}</span>
      <p class="label">${esc(p.kind[l])}</p>
      <h1 class="display">${esc(p.title[l])}</h1>
      ${p.facts ? `<p class="label sub">${l === 'en' ? 'Fact sheet' : 'Ficha técnica'}</p><dl class="meta facts">${Object.keys(FACTS).filter((k) => p.facts[k]).map((k) => `<dt>${FACTS[k][li(l)]}</dt><dd>${esc(p.facts[k][l])}</dd>`).join('')}</dl>
      <p class="tx lede-s">${esc(p.summary[l])}</p>` : `<dl class="meta">${p.meta.map(([k, v]) => `<dt>${esc(k[l])}</dt><dd>${esc(v[l])}</dd>`).join('')}</dl>
      ${p.intro[l].map((x) => `<p class="tx">${esc(x)}</p>`).join('\n      ')}`}
      <div class="tags">${p.tags[l].map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>
    </div>
    <div class="pimg${p.coverContain ? ' contain' : ''}${p.coverDark ? ' dark' : ''}"${p.coverBg ? ` style="background:${p.coverBg}"` : ''}><img src="${r}${cov(p, l)}" alt="${esc(p.coverAlt[l])}"><div class="diag"></div></div>
  </section>
  <div class="pbody wrap">
    ${(() => { let n = 0; return p.blocks.map((b) => block(b.type === 'step' ? { ...b, n: ++n } : b, l, r)).join('\n    '); })()}
  </div>
  <a class="next wrap" href="${r}${projUrl(next, l)}"><span class="label">${esc(T.next)}</span><span class="h3">${esc(next.title[l])} →</span></a>
</article>`;
  return layout({ l, url: projUrl(p, l), altUrl: projUrl(p, T.other), title: `${p.title[l]} — Vitor Marson Silva`, desc: p.summary[l], body, image: cov(p, l) });
}

function notFound() {
  // 404 fica na raiz; usa caminhos absolutos
  const [a, b, c] = ui.en.notFound;
  const [pa, pb, pc] = ui.pt.notFound;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests"><meta name="referrer" content="strict-origin-when-cross-origin"><title>404 — Vitor Marson Silva</title>
<link rel="icon" href="/logo/mark.svg"><link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/styles.css?v=${CSSV}"></head>
<body><main class="wrap block nf"><img class="logo" src="/logo/horizontal.svg" alt="Vitor Marson" width="218"><p class="label">404</p><h1 class="display">${a}</h1><p class="tx">${b} <a href="/">${c}</a></p><p class="tx" lang="pt-BR">${pa} ${pb} <a href="/pt/">${pc}</a></p></main></body></html>`;
}


// Páginas legais (Alemanha): Impressum e Datenschutzerklärung, em alemão com tradução em inglês
const ADDR = ['Vitor Marson Silva', 'Winsstraße 16', '10405 Berlin', 'Deutschland'];
function legalPage(slug, title, de, en) {
  const body = () => `
<section class="wrap block legal-page">
  <p class="label">${title}</p>
  <div class="legal-cols">
    <div lang="de">${de}</div>
    <div lang="en"><p class="label">English</p>${en}</div>
  </div>
</section>`;
  return layout({ l: 'en', url: `${slug}/`, altUrl: `${slug}/`, title: `${title} — Vitor Marson Silva`, desc: title, body });
}
const mail = `<a href="mailto:${site.email}">${site.email}</a>`;
const addr = `<p class="tx">${ADDR.join('<br>')}</p>`;
const impressum = legalPage('impressum', 'Impressum',
  `<h1 class="h2">Impressum</h1><p class="label sub">Angaben gemäß § 5 DDG</p>${addr}<p class="label sub">Kontakt</p><p class="tx">E-Mail: ${mail}</p>
   <p class="label sub">Verantwortlich für den Inhalt</p><p class="tx">Vitor Marson Silva, Anschrift wie oben.</p>
   <p class="tx small">Diese Website ist ein persönliches Portfolio. Für die Inhalte externer Links (z. B. LinkedIn) sind ausschließlich deren Betreiber verantwortlich.</p>`,
  `<h2 class="h3">Legal notice</h2><p class="tx">Information according to § 5 of the German Digital Services Act (DDG):</p>${addr}<p class="tx">Email: ${mail}</p>
   <p class="tx small">This website is a personal portfolio. The operators of linked external sites (e.g. LinkedIn) are solely responsible for their content.</p>`);
const datenschutz = legalPage('datenschutz', 'Datenschutz',
  `<h1 class="h2">Datenschutzerklärung</h1>
   <p class="label sub">1. Verantwortlicher</p>${addr}<p class="tx">E-Mail: ${mail}</p>
   <p class="label sub">2. Hosting</p><p class="tx">Diese Website wird bei GitHub Pages gehostet (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA). Beim Aufruf der Seiten verarbeitet GitHub technisch notwendige Daten, insbesondere Ihre IP-Adresse, Datum und Uhrzeit des Zugriffs sowie Browser-Informationen, um die Website auszuliefern und ihre Sicherheit zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren und stabilen Bereitstellung). Die Übermittlung in die USA stützt sich auf das EU-US Data Privacy Framework. Weitere Informationen: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>.</p>
   <p class="label sub">3. Keine Cookies, kein Tracking</p><p class="tx">Diese Website setzt keine Cookies, verwendet keine Analyse- oder Tracking-Dienste und lädt keine Inhalte von Drittanbietern. Die Schriftarten sind lokal eingebunden.</p>
   <p class="label sub">4. Kontakt per E-Mail</p><p class="tx">Wenn Sie mir eine E-Mail schreiben, verarbeite ich Ihre Angaben nur, um Ihre Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. f DSGVO), und lösche sie, sobald sie dafür nicht mehr benötigt werden.</p>
   <p class="label sub">5. Externe Links</p><p class="tx">Links zu anderen Websites (z. B. LinkedIn) werden erst beim Anklicken aufgerufen. Dann gelten die Datenschutzbestimmungen des jeweiligen Anbieters.</p>
   <p class="label sub">6. Ihre Rechte</p><p class="tx">Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO). Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren, z. B. bei der Berliner Beauftragten für Datenschutz und Informationsfreiheit.</p>`,
  `<h2 class="h3">Privacy policy</h2>
   <p class="tx"><b>Controller:</b> Vitor Marson Silva, Winsstraße 16, 10405 Berlin, Germany, ${mail}.</p>
   <p class="tx"><b>Hosting:</b> this site is hosted on GitHub Pages (GitHub, Inc., USA). When you visit it, GitHub processes technically necessary data such as your IP address, time of access and browser information to deliver the site and keep it secure (Art. 6(1)(f) GDPR). Transfers to the USA rely on the EU-US Data Privacy Framework.</p>
   <p class="tx"><b>No cookies, no tracking:</b> no cookies, analytics or third-party content. Fonts are hosted locally.</p>
   <p class="tx"><b>Email:</b> if you write to me, I use your data only to answer you and delete it when it is no longer needed.</p>
   <p class="tx"><b>External links</b> (e.g. LinkedIn) are only loaded when you click them; the provider’s privacy policy then applies.</p>
   <p class="tx"><b>Your rights:</b> access, rectification, erasure, restriction, portability and objection (Art. 15–21 GDPR), and the right to complain to a data protection authority.</p>`);

const write = (url, html) => {
  const f = join(OUT, url, url.endsWith('.html') ? '' : 'index.html');
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
};

let n = 0;
for (const l of ['en', 'pt']) {
  write(homeUrl(l), home(l)); n++;
  for (const c of ['arch', 'brand']) { write(catUrl(c, l), catPage(c, l)); n++; }
  projects.forEach((p, i) => { write(projUrl(p, l), projectPage(p, i, l)); n++; });
}
write('404.html', notFound());
write('impressum/', impressum); write('datenschutz/', datenschutz); n += 2;
const urls = ['en', 'pt'].flatMap((l) => [homeUrl(l), catUrl('arch', l), catUrl('brand', l), ...projects.map((p) => projUrl(p, l))]);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls, 'impressum/', 'datenschutz/'].map((u) => `  <url><loc>${site.domain}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
console.log(`ok: ${n} páginas em ${OUT}/`);
