import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderEntries } from './render.mjs';
const model = globalThis.PortfolioEditorial;
const draft = {kind:'articles', title:'<texte>',summary:'une synthèse',body:'premier\n\nsecond',category:'Essai',status:'brouillon',selected:false,id:'a'};
test('validation et sélection sont deux opérations indépendantes', () => {
  assert.throws(() => model.transition(draft,'publie'));
  assert.throws(() => model.transition(draft,'valide'));
  const valid = model.transition(model.transition(draft,'a-valider'),'valide');
  assert.deepEqual(model.selectForPublication([valid]).entries,[]);
  const selected = {...valid,selected:true,internal:'privé'};
  const output = model.selectForPublication([draft,selected]).entries;
  assert.equal(output.length,1);
  assert.deepEqual(Object.keys(output[0]).sort(),['kind','title','summary','body','category','date','url'].sort());
  assert.throws(() => model.validatePrivate({...draft,selected:true}));
  assert.equal(model.transition(selected,'archive').selected,false);
});
test('saisie contrôlée et lecture stricte des formats', () => {
  for (const url of ['http://example.net','data:text/plain,test','https://user:password@example.org','https://example.org/?token=private']) assert.throws(() => model.publicFields({...draft,url}));
  assert.throws(() => model.publicFields({...draft,date:'2025-02-29'}));
  assert.equal(model.publicFields({...draft,date:'2024-02-29'}).date,'2024-02-29');
  assert.throws(() => model.parseArchive({format:'portfolio-atelier-v1',entries:[draft,draft]}));
  assert.throws(() => model.readSelection({format:'portfolio-selection-v1',entries:[{...draft}]}));
});
test('rendu par rubrique, échappement HTML et absence de fichier', () => {
  const dir = mkdtempSync(join(tmpdir(),'atelier-test-'));
  const file = join(dir,'selection.json');
  try {
    assert.equal(renderEntries('articles',file),'');
    const selected = {...draft,status:'valide',selected:true,date:'2026-11-29',url:'https://example.org/'};
    writeFileSync(file,JSON.stringify(model.selectForPublication([selected])));
    assert.equal(renderEntries('projets',file),'');
    const html = renderEntries('articles',file);
    assert.match(html,/&lt;texte&gt;/); assert.match(html,/<time datetime="2026-11-29">/); assert.match(html,/<p>premier<\/p>\s*<p>second<\/p>/);
    assert.match(html,/href="https:\/\/example.org\/"/);
    writeFileSync(file,JSON.stringify({format:'portfolio-selection-v1',entries:[{...selected,privateNotes:'privé'}]}));
    assert.throws(() => renderEntries('articles',file));
  } finally { rmSync(file,{force:true}); rmSync(dir,{recursive:true}); }
});