/* Ce module est partagé par l'éditeur local et le générateur de pages. */
(() => {
  'use strict';
  const kinds = ['articles', 'actualites', 'projets', 'experiences'];
  const statuses = ['brouillon', 'prive', 'a-valider', 'valide', 'publie', 'archive'];
  const fields = { title: 160, summary: 900, body: 30000, category: 90, date: 10, url: 1200 };
  const maxEntries = 500;
  const object = (value) => value && typeof value === 'object' && !Array.isArray(value);
  function fail(message) { throw new Error(message); }
  function publicFields(entry) {
    if (!object(entry) || !kinds.includes(entry.kind)) fail('Type de fiche inconnu.');
    const result = { kind: entry.kind };
    for (const [key, max] of Object.entries(fields)) {
      const value = entry[key] ?? '';
      if (typeof value !== 'string' || value.length > max) fail('Champ invalide ou trop long (' + key + ').');
      result[key] = value.trim();
    }
    if (!result.title) fail('Un titre est requis.');
    if (result.date) {
      const instant = new Date(result.date + 'T00:00:00Z');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(result.date) || Number.isNaN(+instant) || instant.toISOString().slice(0, 10) !== result.date) fail('Date incorrecte.');
    }
    if (result.url) {
      let url;
      try { url = new URL(result.url); } catch { fail('Le lien doit être une adresse HTTPS complète.'); }
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) fail('Utilisez un lien HTTPS public, sans identifiants, paramètres ni fragment.');
      result.url = url.href;
    }
    return result;
  }
  function validatePrivate(entry) {
    if (!object(entry) || !statuses.includes(entry.status) || typeof entry.selected !== 'boolean' || typeof entry.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(entry.id)) fail('Métadonnées de fiche invalides.');
    if (entry.selected && !['valide', 'publie'].includes(entry.status)) fail('Une fiche sélectionnée doit être validée.');
    return { ...publicFields(entry), id: entry.id, status: entry.status, selected: entry.selected };
  }
  function parseArchive(value) {
    if (!object(value) || value.format !== 'portfolio-atelier-v1' || !Array.isArray(value.entries) || value.entries.length > maxEntries) fail('Fichier de travail non reconnu ou limite de 500 fiches dépassée.');
    const entries = value.entries.map(validatePrivate);
    if (new Set(entries.map(e => e.id)).size !== entries.length) fail('Des identifiants sont en double.');
    return entries;
  }
  function selectForPublication(entries) {
    return { format: 'portfolio-selection-v1', entries: entries.map(validatePrivate).filter(e => e.selected && ['valide','publie'].includes(e.status)).map(publicFields) };
  }
  function readSelection(value) {
    if (!object(value) || value.format !== 'portfolio-selection-v1' || !Array.isArray(value.entries) || value.entries.length > maxEntries) fail('Export de publication invalide.');
    for (const entry of value.entries) {
      if (!object(entry) || Object.keys(entry).some(key => key !== 'kind' && !(Object.hasOwn(fields, key)))) fail('Champ inattendu dans la sélection publique.');
    }
    return value.entries.map(publicFields);
  }
  const allowed = {
    brouillon: ['prive','a-valider','archive'], prive: ['brouillon','archive'], 'a-valider': ['brouillon','valide','archive'],
    valide: ['brouillon','prive','archive','publie'], publie: ['brouillon','prive','archive'], archive: ['brouillon']
  };
  function transition(entry, next) {
    const current = validatePrivate(entry);
    if (!allowed[current.status].includes(next) || (next === 'publie' && !current.selected)) fail('Transition indisponible.');
    return { ...current, status: next, selected: next === 'publie' && current.selected };
  }
  const escape = (value) => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  globalThis.PortfolioEditorial = { kinds, statuses, allowed, publicFields, validatePrivate, parseArchive, selectForPublication, readSelection, transition, escape, maxEntries };
})();
