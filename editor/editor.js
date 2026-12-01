'use strict';
const model = globalThis.PortfolioEditorial;
const $ = id => document.getElementById(id);
const form = $('entry');
const names = ['kind','title','summary','body','category','date','url'];
const statuses = { brouillon:'Brouillon', prive:'Privé', 'a-valider':'À valider', valide:'Validé', publie:'Publié', archive:'Archivé' };
const steps = { brouillon:'Repasser en brouillon', prive:'Classer privé', 'a-valider':'Soumettre à validation', valide:'Valider le contenu', publie:'Marquer comme effectivement publié', archive:'Archiver' };
const storageKey = 'portfolio-yann-atelier-editorial-v1';
let entries = [], current = null, dirty = false;
const message = text => { $('message').textContent = text; };
const archive = () => ({ format:'portfolio-atelier-v1', entries });
function save(text) {
  try { localStorage.setItem(storageKey, JSON.stringify(archive())); message(text); }
  catch { message(text + ' Le stockage local est indisponible. Exportez la copie privée avant de fermer.'); }
}
function download(name, value) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value,null,2) + '\n'],{type:'application/json'}));
  const link = document.createElement('a');
  link.href = url; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function render() {
  const select = $('items');
  select.replaceChildren(...entries.map(entry => new Option(entry.title + ' · ' + statuses[entry.status],entry.id)));
  select.value = current ?? '';
  const entry = entries.find(item => item.id === current);
  $('workflow').hidden = !entry;
  if (entry) {
    $('current').textContent = 'État actuel · ' + statuses[entry.status];
    $('steps').replaceChildren(...model.allowed[entry.status].filter(state => state !== 'publie' || entry.selected).map(next => {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = steps[next];
      button.onclick = () => {
        if (dirty) return message('Enregistrez les modifications avant de changer l’état.');
        if (next === 'publie' && !confirm('La fiche figure-t-elle déjà dans la version effectivement publiée du site ?')) return;
        entries = entries.map(x => x.id === current ? model.transition(x,next) : x);
        save('État mis à jour.'); render();
      }; return button;
    }));
    $('select-row').hidden = !['valide','publie'].includes(entry.status);
    $('selected').checked = entry.selected;
  }
  const selection = model.selectForPublication(entries);
  const preview = $('selection');
  preview.replaceChildren();
  if (!selection.entries.length) preview.textContent = 'Aucune fiche sélectionnée.';
  for (const item of selection.entries) {
    const card = document.createElement('article');
    const heading = document.createElement('h3'); heading.textContent = item.title; card.append(heading);
    for (const value of [[item.kind,item.category,item.date].filter(Boolean).join(' · '),item.summary,item.body,item.url].filter(Boolean)) {
      const line = document.createElement('p'); line.textContent = value; card.append(line);
    }
    preview.append(card);
  }
}
function openEntry(entry) {
  form.reset();
  current = entry?.id ?? null;
  if (entry) names.forEach(key => { form.elements.namedItem(key).value = entry[key]; });
  $('form-heading').textContent = entry ? 'Modifier la fiche' : 'Nouvelle fiche';
  dirty = false; render();
}
const discard = () => !dirty || confirm('Abandonner les modifications non enregistrées de la fiche ?');
form.addEventListener('input', () => {dirty = true;});
$('items').onchange = () => {
  const id = $('items').value;
  if (discard()) openEntry(entries.find(e => e.id === id));
  else $('items').value = current ?? '';
};
$('new').onclick = () => { if (discard()) { openEntry(null); form.elements.title.focus(); } };
$('selected').onchange = () => {
  if (dirty) { message('Enregistrez la fiche avant de changer la sélection.'); render(); return; }
  entries = entries.map(e => e.id === current ? model.validatePrivate({...e,selected:$('selected').checked}) : e);
  save('Sélection mise à jour.'); render();
};
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const fields = model.publicFields(Object.fromEntries(new FormData(form)));
    const old = entries.find(e => e.id === current);
    if (!old && entries.length >= model.maxEntries) throw new Error('Limite de 500 fiches atteinte.');
    const changed = !old || names.some(key => fields[key] !== old[key]);
    const id = old?.id ?? ('fiche-' + crypto.getRandomValues(new Uint32Array(3)).join('-'));
    const entry = !changed ? old : model.validatePrivate({...fields,id,status:old?.status === 'prive' ? 'prive' : 'brouillon',selected:false});
    entries = old ? entries.map(e => e.id === id ? entry : e) : [...entries,entry];
    save('Fiche enregistrée · ' + statuses[entry.status] + '.'); openEntry(entry);
  } catch(err) { message(err.message); }
});
$('backup').onclick = () => {
  if (dirty) return message('Enregistrez vos modifications avant l’export.');
  download('atelier-prive.json', archive());
};
$('publish').onclick = () => {
  if (dirty) return message('Enregistrez vos modifications avant l’export.');
  const result = model.selectForPublication(entries);
  if (!result.entries.length && !confirm('Exporter une sélection vide ? Son intégration retirera les fiches éditoriales de la prochaine version.')) return;
  download('selection.json',result);
  message('Sélection exportée. Placez le fichier dans le dossier content du projet pour la prochaine génération des pages.');
};
$('load').onchange = async ({target}) => {
  const file = target.files[0]; target.value = '';
  if (!file) return;
  try {
    if (file.size > 20000000) throw new Error('Fichier limité à 20 Mo.');
    const restored = model.parseArchive(JSON.parse(await file.text()));
    if ((entries.length || dirty) && !confirm('Remplacer le travail actuel par cette copie privée ? Exportez votre copie actuelle pour la conserver.')) return;
    entries = restored.map(entry => ({...entry,selected:false}));
    save('Copie restaurée. Relisez les fiches validées avant de les sélectionner.'); openEntry(null);
  } catch (err) {message('Import interrompu. ' + err.message);}
};
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
try { const value = localStorage.getItem(storageKey); if (value) entries = model.parseArchive(JSON.parse(value)); }
catch {message('Le stockage local est indisponible ou illisible. Vous pouvez importer une copie privée et exporter votre travail.');}
openEntry(null);