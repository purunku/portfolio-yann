import { readFileSync } from 'node:fs';
import './model.js';

const { kinds, escape, readSelection } = globalThis.PortfolioEditorial;
const defaultFile = new URL('../content/selection.json', import.meta.url);
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });

export function renderEntries(kind, file = defaultFile) {
  if (!kinds.includes(kind)) throw new Error('Type de fiche inconnu.');
  let raw;
  try { raw = readFileSync(file, 'utf8'); } catch (err) {
    if (err.code === 'ENOENT') return '';
    throw err;
  }
  return readSelection(JSON.parse(raw)).filter(entry => entry.kind === kind).map(entry => {
    const meta = [entry.category && escape(entry.category), entry.date && '<time datetime="' + escape(entry.date) + '">' + dateFormat.format(new Date(entry.date + 'T00:00:00Z')) + '</time>'].filter(Boolean).join(' · ');
    const parts = [
      '<article class="panel editorial-entry">',
      meta && '<p class="kicker">' + meta + '</p>',
      '<h3>' + escape(entry.title) + '</h3>',
      entry.summary && '<p>' + escape(entry.summary) + '</p>',
      ...entry.body.split(/\r?\n\s*\n/).filter(Boolean).map(p => '<p>' + escape(p).replace(/\r?\n/g,'<br>') + '</p>'),
      entry.url && '<p><a href="' + escape(entry.url) + '" rel="noreferrer">Consulter la source de « ' + escape(entry.title) + ' »</a></p>',
      '</article>'
    ];
    return parts.filter(Boolean).join('\n');
  }).join('\n');
}
