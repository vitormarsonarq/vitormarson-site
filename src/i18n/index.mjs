// Gera espanhol (es) e alemão (de) a partir do inglês de content.mjs, usando os dicionários es.mjs e de.mjs.
// Texto sem tradução continua em inglês, e o build lista quais são.
import { site, ui, path, education, projects } from '../content.mjs';
import es from './es.mjs';
import de from './de.mjs';

export const LANGS = ['en', 'pt', 'es', 'de'];
export const LANG_NAMES = { en: ['EN', 'English'], pt: ['PT', 'Português'], es: ['ES', 'Español'], de: ['DE', 'Deutsch'] };
const DICT = { es, de };
export const missing = { es: new Set(), de: new Set() };

// textos que ficam iguais em todos os idiomas (nomes próprios, ferramentas, caminhos de imagem)
const SAME = new Set(['en', 'pt', 'PT', 'Português', 'Media Designer', 'Instituto de Desenho Instrucional', 'Centro Universitário Senac', '2026: Horizonte.',
  'kolsch-and-co', 'Kolsch & Co', 'new-work-guide', 'New Work Guide', 'Horiba Scientific', 'cplus-stands', 'Cplus Stands', 'baronesa-cafe-bar', 'Baronesa Café Bar',
  'forme-pop-up-store', 'Forme Pop-up Store', 'mein-bioladchen', 'Mein Biolädchen', 'fernarbeit-landing-page', 'carryme-to', 'gabrielle-ribeiro', 'Gabrielle Ribeiro', 'Claude · Claude Code · ChatGPT']);
const keep = (s) => SAME.has(s) || s.startsWith('img/') || !/[a-z]{2}/i.test(s) || /^[\w.&-]+( · [\w.&-]+)+$/.test(s) || /^[A-Z][\w.&-]*$/.test(s);

function tr(v, l) {
  if (typeof v === 'string') {
    if (v in DICT[l]) return DICT[l][v];
    if (!keep(v)) missing[l].add(v);
    return v;
  }
  if (Array.isArray(v)) return v.map((x) => tr(x, l));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tr(x, l)]));
  return v;
}

// em todo objeto { en, pt } do conteúdo, cria es e de
function addLangs(v) {
  if (Array.isArray(v)) { v.forEach(addLangs); return; }
  if (!v || typeof v !== 'object') return;
  if ('en' in v && 'pt' in v) { for (const l of ['es', 'de']) if (!(l in v)) v[l] = tr(v.en, l); return; }
  Object.values(v).forEach(addLangs);
}
addLangs(path); addLangs(education); addLangs(projects);

ui.es = { ...tr(ui.en, 'es'), lang: 'es' };
ui.de = { ...tr(ui.en, 'de'), lang: 'de' };

// textos de interface que estavam fixos no build.mjs
export const B = {
  en: { skip: 'Skip to content', mainNav: 'Main', privacy: 'Privacy', inNumbers: 'In numbers', projects: 'projects', factSheet: 'Fact sheet', archTag: 'Architecture', langNav: 'Language',
    facts: { client: 'Client', location: 'Location', year: 'Year', area: 'Area', type: 'Type', role: 'My role', team: 'Team', status: 'Status' },
    steps: { brief: 'Brief', concept: 'Concept', project: 'Project', result: 'Result', ai: 'AI workflow' } },
  pt: { skip: 'Pular para o conteúdo', mainNav: 'Principal', privacy: 'Privacidade', inNumbers: 'Em números', projects: 'projetos', factSheet: 'Ficha técnica', archTag: 'Arquitetura', langNav: 'Idioma',
    facts: { client: 'Cliente', location: 'Local', year: 'Ano', area: 'Área', type: 'Tipo', role: 'Meu papel', team: 'Equipe', status: 'Situação' },
    steps: { brief: 'Briefing', concept: 'Conceito', project: 'Projeto', result: 'Resultado', ai: 'Processo com IA' } },
  es: { aiNote: 'Esta versión fue traducida con IA.', skip: 'Saltar al contenido', mainNav: 'Principal', privacy: 'Privacidad', inNumbers: 'En cifras', projects: 'proyectos', factSheet: 'Ficha técnica', archTag: 'Arquitectura', langNav: 'Idioma',
    facts: { client: 'Cliente', location: 'Ubicación', year: 'Año', area: 'Superficie', type: 'Tipo', role: 'Mi papel', team: 'Equipo', status: 'Estado' },
    steps: { brief: 'Briefing', concept: 'Concepto', project: 'Proyecto', result: 'Resultado', ai: 'Proceso con IA' } },
  de: { aiNote: 'Diese Version wurde mit KI übersetzt.', skip: 'Zum Inhalt springen', mainNav: 'Hauptmenü', privacy: 'Datenschutz', inNumbers: 'In Zahlen', projects: 'Projekte', factSheet: 'Steckbrief', archTag: 'Architektur', langNav: 'Sprache',
    facts: { client: 'Auftraggeber', location: 'Ort', year: 'Jahr', area: 'Fläche', type: 'Typ', role: 'Meine Rolle', team: 'Team', status: 'Status' },
    steps: { brief: 'Briefing', concept: 'Konzept', project: 'Entwurf', result: 'Ergebnis', ai: 'KI-Workflow' } },
};

export { site, ui, path, education, projects };
