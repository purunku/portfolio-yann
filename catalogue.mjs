import {readFileSync} from 'node:fs';

const entries = JSON.parse(readFileSync(new URL('./contenus/catalogues.fr.json', import.meta.url), 'utf8'));
const sortByUpdate = (a, b) => b.updated.localeCompare(a.updated);
entries.articles.sort(sortByUpdate);
export function latestArticle() { return entries.articles[0] ?? null; }
export function projectArticle(slug) {
  return entries.articles.find(article => article.project === slug);
}
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
const escape = value => String(value).replace(/[&<>"']/g, c => entities[c]);
const dateFormat = new Intl.DateTimeFormat('fr-FR', {dateStyle:'long', timeZone:'UTC'});

function safeUrl(value) {
  const u = new URL(value);
  if (u.protocol !== 'https:') throw Error('Les sources des catalogues doivent utiliser HTTPS.');
  return escape(u.href);
}

function selectFilter(items, field, title, allLabel) {
  const choices = [...new Set(items.map(item => item[field]))].sort((a,b) => a.localeCompare(b, 'fr'));
  return `<label>${title}<select data-field="${field}"><option value="">${allLabel}</option>${choices.map(choice=>`<option>${escape(choice)}</option>`).join('')}</select></label>`;
}

function card(item, kind) {
  const article = kind === 'articles';
  const meta = article
    ? `Mis à jour le <time datetime="${escape(item.updated)}">${escape(dateFormat.format(new Date(item.updated)))}</time>`
    : escape(`${item.level} NSI · ${item.type}`);
  const attrs = ['topic', ...(article?[]:['level','type'])].map(field=>` data-${field}="${escape(item[field])}"`).join('');
  return `<article class="cat-item"${attrs}>
    <div class="cat-meta">${meta}</div>
    <div><h3><a href="${safeUrl(item.url)}">${escape(item.title)}</a></h3>
    <p>${escape(item.description)}</p><small>${escape(item.source)} · ${escape(item.topic)}</small></div>
  </article>`;
}

function library(kind) {
  const article = kind === 'articles';
  const items = entries[kind];
  const noun = article?'publication':'ressource';
  const title = article?'Articles parus ailleurs':'Ressources pour la classe';
  const description = article?'Retrouvez les articles que j’ai publiés au lycée des Lumières et les communiqués qui présentent nos projets. Chaque titre ouvre la publication originale.':'Une sélection de cours et d’activités externes pour les élèves et leurs enseignants. Chaque titre ouvre le support chez son éditeur.';
  if (!items.length) return `<section class="cat-section"><h2>${title}</h2><p>Aucune ${noun} disponible pour le moment.</p></section>`;
  return `<section class="cat-section" data-catalogue data-noun="${noun}"><h2>${title}</h2><p class="cat-lead">${description}</p>
    <div class="cat-filters" hidden><label>Recherche<input type="search" placeholder="Titre, mot-clé…" data-query></label>
    ${article?'':selectFilter(items,'level','Niveau','Tous les niveaux')}
    ${selectFilter(items,'topic',article?'Catégorie':'Chapitre',article?'Toutes les catégories':'Tous les chapitres')}
    ${article?'':selectFilter(items,'type','Format','Tous les formats')}
    </div>
    <div class="cat-list-head"><p role="status" aria-live="polite" aria-atomic="true" data-total>${items.length} ${noun}${items.length>1?'s':''}</p><button type="button" data-reset hidden>Effacer les filtres</button></div>
    <div class="cat-list">${items.map(item=>card(item,kind)).join('')}</div><p data-empty hidden>Aucun résultat pour cette recherche. Essayez un autre mot ou effacez les filtres.</p>
  </section>`;
}

function workshop() {
  return `<section class="cat-section cat-workshop" data-workshop><p class="kicker">Atelier interactif du portfolio</p>
    <h2>Diviser pour chercher</h2><p class="cat-lead">Dans un tableau trié, une seule comparaison suffit à écarter une moitié de l’intervalle. Choisissez une valeur et suivez la recherche.</p>
    <div data-workshop-controls hidden><label>Valeur à rechercher <select data-target>
    ${[7,23,35,39,45].map(n=>`<option${n===35?' selected':''}>${n}</option>`).join('')}</select></label>
    <button class="btn" type="button" data-next>Comparer</button><button class="cat-secondary" type="button" data-restart>Recommencer</button></div>
    <div class="cat-cells" aria-label="Tableau trié">${[5,7,12,14,23,27,35,40,41,45].map(n=>`<span data-cell="${n}">${n}</span>`).join('')}</div>
    <p role="status" data-step aria-atomic="true">Le tableau contient dix valeurs, de 5 à 45.</p>
    <noscript><p>Activez JavaScript pour manipuler le tableau. Le cours lié ci-dessous explique chaque étape.</p></noscript>
  </section>`;
}

export function catalogue(kind, basePath = '') {
  if (!['nsi','articles'].includes(kind)) throw Error('Catalogue inconnu.');
  const intro = kind==='nsi' ? `<section class="cat-section cat-school">
    <div><p class="kicker">Enseignement à Mayotte</p><h2>L’informatique au lycée</h2>
    <p>Mon parcours d’enseignant en numérique et sciences informatiques nourrit cette bibliothèque. Les supports personnels et les réalisations d’élèves seront ajoutés après vérification de leurs droits de diffusion.</p></div>
    <aside><h3>Les métiers du numérique en classe</h3><p>Du 2 au 6 décembre 2024, le programme du lycée des Lumières prévoyait des échanges en visioconférence avec des professionnels du développement, de la cybersécurité, de la donnée et de la recherche.</p><a href="https://lpo-des-lumieres.ac-mayotte.fr/Semaine-NSI.html">Lire le programme du lycée</a></aside>
  </section>` : '';
  return `<link rel="stylesheet" href="${basePath}/assets/catalogue.css">${intro}${library(kind)}${kind==='nsi'?workshop():''}<script defer src="${basePath}/assets/catalogue.js"></script>`;
}
