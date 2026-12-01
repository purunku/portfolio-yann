// Un export de publication ne contient que ces dimensions normalisées.
export const groups = {
  immobilier: { ensemble: 'Ensemble immobilier', meuble: 'Location meublée', nue: 'Location nue' },
  finances: { ensemble: 'Portefeuille global', actions: 'Actions', obligations: 'Obligations', monetaire: 'Monétaire', numerique: 'Actifs numériques', pea: 'PEA', cto: 'Compte-titres', assurance: 'Assurance-vie', per: 'PER' }
};

const percent = '%';
export const metrics = {
  immobilier: {
    brut: ['Rendement locatif brut', percent, 'Loyers hors charges encaissés sur douze mois, divisés par le coût d’acquisition complet, frais et travaux initiaux compris. Le ratio exige douze mois de recul.'],
    net: ['Rendement locatif net', percent, 'Loyers encaissés sur douze mois, diminués des charges d’exploitation supportées par le propriétaire, rapportés au coût d’acquisition complet. Les remboursements d’emprunt et la fiscalité personnelle sont traités séparément.'],
    apres_impot: ['Rendement après fiscalité', percent, 'Le numérateur du rendement net est diminué des impôts effectivement attribuables aux loyers de la période. Le coût d’acquisition reste identique.'],
    occupation: ['Taux d’occupation', percent, 'Sur les douze derniers mois, nombre de jours loués rapporté au nombre de jours proposés à la location. Un jour hors exploitation est exclu du numérateur et du dénominateur.'],
    loyers: ['Évolution des loyers', 'indice', 'Total des loyers hors charges sur douze mois à périmètre constant, ramené à 100 à la première observation de la série complète.'],
    charges: ['Évolution des charges', 'indice', 'Total des charges d’exploitation non récupérées sur douze mois à périmètre constant, ramené à 100 à la première observation de la série complète.'],
    valeur: ['Évolution de la valorisation', 'indice', 'Valeur estimée du même périmètre de biens, ramenée à 100 à la première observation de la série complète. Une estimation dépend de ses hypothèses et d’une date de référence.']
  },
  finances: {
    indice: ['Portefeuille en base 100', 'indice', 'Le premier mois de la série complète vaut 100. Les valeurs suivantes enchaînent les rendements pondérés dans le temps, exprimés en euros, revenus réinvestis et frais du portefeuille déduits, avant fiscalité personnelle.'],
    twr: ['Performance cumulée (TWR)', percent, 'Chaque apport ou retrait délimite une sous-période. Les facteurs de rendement sont multipliés entre eux, puis diminués de 1. Le cumul commence au début de la série complète. Les flux externes sont neutralisés.'],
    mensuel: ['Performance mensuelle', percent, 'Rendement pondéré dans le temps du mois civil, en euros, revenus réinvestis, frais du portefeuille déduits et avant fiscalité personnelle.'],
    annualise: ['Performance annualisée', percent, 'À partir d’un an d’observations, le facteur de rendement cumulé est élevé à la puissance 365 divisée par le nombre de jours de la période, puis diminué de 1.'],
    mwr: ['Rendement des capitaux (MWR)', percent, 'Taux annuel qui annule la valeur actualisée des flux datés, valeur terminale comprise. Son calcul exige un historique complet et une solution interprétable.'],
    repli: ['Repli maximal', percent, 'Plus forte baisse relative entre un sommet et un creux ultérieur sur les observations mensuelles en base 100 depuis l’origine. La valeur est exprimée avec un signe négatif.'],
    volatilite: ['Volatilité annualisée', percent, 'Écart-type d’échantillon des douze derniers rendements mensuels, multiplié par la racine carrée de 12. Cette mesure suppose douze observations consécutives.'],
    allocation: ['Poids dans le portefeuille', percent, 'Part relative du groupe dans la valorisation totale à la fin du mois. Les allocations par enveloppe et par classe d’actifs forment deux lectures distinctes.']
  }
};

export function validate(data, kind) {
  function exact(record, names) {
    return record && typeof record === 'object' && !Array.isArray(record) &&
      Object.keys(record).length === names.length && names.every(k => Object.hasOwn(record,k));
  }
  function requireValue(condition, message) { if (!condition) throw new Error(message); }
  requireValue(Object.hasOwn(groups,kind), 'Rubrique inconnue.');
  requireValue(exact(data,['version','kind','approved','asOf','rows']) && data.version === 1 &&
    data.kind === kind && data.approved === true, 'Export non approuvé ou schéma incompatible.');
  requireValue(typeof data.asOf === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.asOf) &&
    Number.isFinite(Date.parse(data.asOf)) && new Date(data.asOf).toISOString().startsWith(data.asOf) &&
    data.asOf <= new Date().toISOString().slice(0,10), 'Date de mise à jour invalide.');
  requireValue(Array.isArray(data.rows) && data.rows.length <= 12000, 'Nombre d’observations invalide.');
  const seen = new Set();
  const starts = new Map();
  for (const row of data.rows) {
    requireValue(exact(row,['month','group','metric','value']), 'Champs non autorisés dans une observation.');
    const { month, group, metric, value } = row;
    requireValue(typeof month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && new Date(Date.UTC(+month.slice(0,4), +month.slice(5), 0)).toISOString().slice(0,10) <= data.asOf, 'Le mois doit être clos à la date de mise à jour.');
    requireValue(typeof group === 'string' && Object.hasOwn(groups[kind],group) &&
      typeof metric === 'string' && Object.hasOwn(metrics[kind],metric), 'Groupe ou indicateur non autorisé.');
    requireValue(Number.isFinite(value) && Math.abs(value) <= 100000 && Math.abs(value * 100 - Math.round(value * 100)) < 0.000001, 'Valeur non finie, hors échelle ou trop précise.');
    if (metrics[kind][metric][1] === 'indice' || ['volatilite','brut'].includes(metric)) requireValue(value >= 0, 'Valeur négative interdite.');
    if (['occupation','allocation'].includes(metric)) requireValue(value >= 0 && value <= 100, 'Pourcentage hors limites.');
    if (metric === 'repli') requireValue(value <= 0 && value >= -100, 'Repli hors limites.');
    if (metrics[kind][metric][1] === 'indice') {
      const series = group + '|' + metric;
      if (!starts.has(series) || starts.get(series).month > month) starts.set(series,row);
    }
    const key = [month,group,metric].join('|');
    requireValue(!seen.has(key),'Observation en double.');
    seen.add(key);
  }
  for (const first of starts.values()) requireValue(first.value === 100,'La première observation d’un indice doit valoir 100.');
  return data;
}
