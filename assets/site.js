const root=document.documentElement;
const theme=document.querySelector('.theme');
const icons={dark:'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>',light:theme.innerHTML};
function setTheme(value){root.dataset.theme=value;theme.innerHTML=icons[value];theme.setAttribute('aria-label',value==='light'?'Activer le thème sombre':'Activer le thème clair')}
let value='light';try{value=localStorage.getItem('portfolio-theme')==='dark'?'dark':'light'}catch{}
setTheme(value);
theme.onclick=()=>{const v=root.dataset.theme==='light'?'dark':'light';setTheme(v);try{localStorage.setItem('portfolio-theme',v)}catch{}};
const nav=document.getElementById('nav'),hamb=document.querySelector('.hamb'),groups=[...document.querySelectorAll('.navgroup')];
function closeNav(){nav.classList.remove('open');hamb.setAttribute('aria-expanded','false');hamb.setAttribute('aria-label','Ouvrir la navigation')}
hamb.onclick=()=>{const open=nav.classList.toggle('open');hamb.setAttribute('aria-expanded',String(open));hamb.setAttribute('aria-label',open?'Fermer la navigation':'Ouvrir la navigation')};
for(const group of groups)group.addEventListener('toggle',()=>{if(group.open)groups.filter(x=>x!==group).forEach(x=>x.open=false)});
document.addEventListener('click',e=>{groups.filter(x=>!x.contains(e.target)).forEach(x=>x.open=false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const group=groups.find(x=>x.open);if(group){group.open=false;group.querySelector('summary').focus()}else if(nav.classList.contains('open')){closeNav();hamb.focus()}}});
const filters=document.getElementById('project-filters');
if(filters){const records=[...document.querySelectorAll('[data-record]')],out=document.querySelector('#matches');const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();const apply=()=>{const data=new FormData(filters);let count=0;for(const rec of records){const hit=norm(rec.textContent+' '+rec.dataset.tech).includes(norm(data.get('q')))&&['category','tech','year','status'].every(k=>!data.get(k)||rec.dataset[k]===data.get(k));rec.hidden=!hit;if(hit)count++}out.textContent=count?count+' projet'+(count>1?'s':''):'Aucun projet ne correspond à ces critères.'};filters.addEventListener('input',apply);filters.addEventListener('reset',()=>setTimeout(apply));filters.addEventListener('submit',e=>{e.preventDefault();apply()});apply()}

