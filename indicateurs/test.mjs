import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { validate } from './methodes.mjs';
import { dashboard } from '../dashboard.mjs';
const clean = () => ({version:1,kind:'finances',approved:true,asOf:'2024-05-31',rows:[
  {month:'2024-03',group:'ensemble',metric:'indice',value:100},
  {month:'2024-04',group:'ensemble',metric:'indice',value:104.53}]});
test('accepte un export synthétique approuvé et les séries vides',()=>{
  assert.equal(validate(clean(),'finances').rows.length,2);
  assert.doesNotThrow(()=>validate({...clean(),rows:[]},'finances'));
});
for (const [title, edit] of [
  ['champ privé au niveau racine',d=>d.note='interdit'],
  ['champ inconnu dans une ligne',d=>d.rows[0].balance=7],
  ['export en brouillon',d=>d.approved=false],
  ['groupe libre',d=>d.rows[0].group='texte'],
  ['date impossible',d=>d.asOf='2024-02-31'],
  ['mois inachevé',d=>d.asOf='2024-04-18'],
  ['mois invalide',d=>d.rows[0].month='2024-15'],
  ['ligne en double',d=>d.rows.push(d.rows[0])],
  ['indice sans origine à 100',d=>d.rows[0].value=101],
  ['valeur très précise',d=>d.rows[1].value=101.211],
  ['valeur non finie',d=>d.rows[1].value=NaN],
  ['ratio incohérent',d=>{d.rows[1].metric='allocation';d.rows[1].value=101;}],
  ['clé héritée',d=>d.rows[0].metric='constructor']
]) test('refuse '+title,()=>{const d=clean();edit(d);assert.throws(()=>validate(d,'finances'));});
test('refuse les jeux destinés à une autre rubrique',()=>assert.throws(()=>validate(clean(),'immobilier')));
test('les deux pages décrivent leurs conventions',()=>{
  assert.match(dashboard('finances'),/sous-période/);
  assert.match(dashboard('immobilier'),/jours proposés/);
});
test('import puis génération et conservation du dernier export valide',async()=>{
  const folder = await mkdtemp(join(tmpdir(),'portfolio-dashboard-'));
  try {
    await mkdir(join(folder,'indicateurs'));
    for (const path of ['dashboard.mjs','indicateurs/methodes.mjs','indicateurs/importer.mjs']) {
      await cp(new URL('../'+path,import.meta.url),join(folder,path));
    }
    const input = join(folder,'approved.json');
    const run = () => spawnSync(process.execPath,[join(folder,'indicateurs/importer.mjs'),'finances',input],{encoding:'utf8'});
    await writeFile(input,JSON.stringify(clean()));
    assert.equal(run().status,0);
    const {dashboard: render} = await import(pathToFileURL(join(folder,'dashboard.mjs')));
    const html = render('finances');
    assert.match(html,/104,53 indice/);
    assert.match(html,/data-db-period/);
    assert.match(html,/2024-03/);
    await writeFile(input,JSON.stringify({...clean(),privateField:'test'}));
    assert.notEqual(run().status,0);
    const saved = JSON.parse(await readFile(join(folder,'indicateurs/finances.json'),'utf8'));
    assert.deepEqual(saved,clean());
  } finally { await rm(folder,{recursive:true,force:true}); }
});

