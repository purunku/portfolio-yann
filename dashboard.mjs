import { existsSync, readFileSync } from 'node:fs';
import { groups, metrics, validate } from './indicateurs/methodes.mjs';

const fmt = value => new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(value);
const monthName = month => new Intl.DateTimeFormat('fr-FR',{ month:'long', year:'numeric',timeZone:'UTC' }).format(new Date(month+'-01'));
const options = (entries) => entries.map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('');
const disclosure = (title, body) => '<details><summary>'+title+'</summary><p>'+body+'</p></details>';

export function dashboard(kind, basePath = '') {
  if (!Object.hasOwn(metrics,kind)) throw new Error('Rubrique inconnue');
  const file = new URL('./indicateurs/'+kind+'.json',import.meta.url);
  const data = existsSync(file) ? validate(JSON.parse(readFileSync(file,'utf8')),kind) : null;
  const rows = data?.rows ?? [];
  const populated = rows.length > 0;
  const present = [...new Set(rows.map(row=>row.metric))];
  const metricOptions = present.map(m=>[m,metrics[kind][m][0]]);
  const table = populated ? '<details><summary>Consulter les observations</summary><div class="table-wrap"><table><caption>Indicateurs mensuels validés</caption><thead><tr><th scope="col">Mois</th><th scope="col">Périmètre</th><th scope="col">Indicateur</th><th scope="col">Valeur</th></tr></thead><tbody>'+rows.map(r=>'<tr data-month="'+r.month+'" data-metric="'+r.metric+'" data-group="'+r.group+'" data-value="'+r.value+'"><td>'+monthName(r.month)+'</td><td>'+groups[kind][r.group]+'</td><td>'+metrics[kind][r.metric][0]+'</td><td>'+fmt(r.value)+' '+metrics[kind][r.metric][1]+'</td></tr>').join('')+'</tbody></table></div></details>' : '';
  const groupEntries = Object.entries(groups[kind]).filter(([g])=>rows.some(row=>row.group===g));
  const filters = populated ? '<div class="db-filters" hidden><label>Indicateur <select data-db-metric>'+options(metricOptions)+'</select></label><label>Périmètre <select data-db-group>'+options(groupEntries)+'</select></label><label>Période affichée <select data-db-period>'+options([['0','Tout l’historique'],['12','12 derniers mois'],['36','36 derniers mois']])+'</select></label></div><div data-db-chart></div><p role="status" data-db-status></p>'+table : '<p>Aucune série de performance publiée à ce jour.</p>';
  const specific = kind === 'immobilier'
    ? disclosure('Trésorerie, résultat et financement','Le suivi de trésorerie intègre les encaissements, décaissements, travaux et échéances du prêt. Dans une échéance, les intérêts représentent le coût de financement et le remboursement du capital réduit la dette. Le résultat comptable suit d’autres règles, notamment l’amortissement. Le résultat fiscal dépend du régime applicable.')
    : disclosure('Choisir une référence comparable','La comparaison exige les mêmes dates, devise et convention de réinvestissement des revenus. Les frais inclus, la fréquence de valorisation et la fiscalité retenue doivent être documentés pour chaque série. Les indices de marché et les simulations ne sont pas intégrés à cet export.');
  const caveat = kind === 'finances' ? '<p class="db-note">Cette rubrique présente une démarche personnelle. Elle ne constitue pas un conseil en investissement personnalisé. Les performances passées ne préjugent pas des performances futures.</p>' : '';
  return '<section class="panel db-panel" data-db><h2>Tableau de bord '+(kind==='immobilier'?'immobilier':'financier')+'</h2>'+(populated?'<p>Export validé et actualisé le '+new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'UTC'}).format(new Date(data.asOf))+'.</p>':'')+filters+'<h3>Méthodes de lecture</h3>'+specific+Object.values(metrics[kind]).map(([title,unit,body])=>disclosure(title,body)).join('')+caveat+'</section>'+(populated?'<script src="'+basePath+'/assets/dashboard.js" defer></script>':'');
}

