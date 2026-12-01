import fs from 'node:fs';
import {person,milestones} from './content/fr.mjs';
const lines=[];const hex=s=>Buffer.from(s.replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/œ/g,'oe'),'latin1').toString('hex');
function label(txt,x,y,size=11,font='F1'){lines.push('BT /'+font+' '+size+' Tf '+x+' '+y+' Td <'+hex(txt)+'> Tj ET')}
function para(txt,y){let line='';for(const word of txt.split(' ')){if((line+' '+word).length>86){label(line,48,y);y-=16;line=''}line+=(line?' ':'')+word}if(line){label(line,48,y);y-=16}return y}
lines.push('0.065 0.17 0.23 rg 0 678 595 164 re f','1 1 1 rg');label(person.name,45,770,29,'F2');label('Pilotage de la performance  /  Systèmes d’information  /  Enseignement',48,730,13);label('Parcours professionnel',48,699,11);
lines.push('0.06 0.17 0.23 rg');let y=642;for(const [yr,t,org,d] of milestones){label(yr+'   '+t,48,y,15,'F2');label(org,48,y-20,11);y=para(d,y-40)-21}
label('Enseignement et projets',48,y,15,'F2');y=para('Enseignement des sciences informatiques. Résilience 976, plateforme de préparation aux risques à Mayotte. Gestion Patrimoine, application locale de suivi et d’analyse.',y-23)-16;
label('Contact professionnel',48,y,15,'F2');label(person.linkedin,48,y-22,10);
const stream=lines.join('\n'),objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];let pdf='%PDF-1.4\n';const pos=[0];objs.forEach((o,i)=>{pos.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});const start=pdf.length;pdf+='xref\n0 7\n0000000000 65535 f \n'+pos.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF';fs.writeFileSync('dist/assets/yann-tchobdrenovitch-cv.pdf',pdf,'ascii');

