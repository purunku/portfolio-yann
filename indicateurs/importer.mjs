import { readFile, rename, writeFile, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { validate } from './methodes.mjs';

const [kind, source] = process.argv.slice(2);
if (!['immobilier','finances'].includes(kind) || !source) {
  console.error('Usage : node indicateurs/importer.mjs immobilier|finances chemin-vers-export-approuve.json');
  process.exitCode = 1;
} else {
  const temporary = new URL('./.'+randomUUID()+'.tmp', import.meta.url);
  try {
    const raw = await readFile(source);
    if (raw.byteLength > 2_500_000) throw new Error('Export trop volumineux.');
    const data = validate(JSON.parse(raw),kind);
    data.rows.sort((a,b)=>a.month.localeCompare(b.month)||a.metric.localeCompare(b.metric)||a.group.localeCompare(b.group));
    await writeFile(temporary,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
    await rename(temporary,new URL('./'+kind+'.json',import.meta.url));
    console.log('Export validé, prêt à générer. '+data.rows.length+' observations.');
  } catch (error) {
    // Le texte d'une erreur de parsing peut contenir un fragment du fichier source.
    console.error(error instanceof SyntaxError?'JSON invalide.':error.message);
    process.exitCode=1;
  } finally {
    await unlink(temporary).catch(error=>{ if(error.code!=='ENOENT') throw error; });
  }
}

