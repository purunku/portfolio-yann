(() => {
  const db = document.querySelector('[data-db]');
  if (!db) return;
  const metric = db.querySelector('[data-db-metric]');
  const group = db.querySelector('[data-db-group]');
  const period = db.querySelector('[data-db-period]');
  if (!metric) return;
  const chart = db.querySelector('[data-db-chart]');
  const status = db.querySelector('[data-db-status]');
  const rows = [...db.querySelectorAll('tbody tr')];
  function monthNumber(ym) { return Number(ym.slice(0,4))*12 + Number(ym.slice(5)); }
  const format = n => new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(n);
  function lineChart(series) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    function add(tag,attrs,content) {
      const el = document.createElementNS(svg.namespaceURI,tag);
      Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
      if(content !== undefined) el.textContent=content;
      svg.append(el);
      return el;
    }
    svg.setAttribute('viewBox','0 0 600 185');
    svg.setAttribute('width','100%');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',metric.selectedOptions[0].textContent+' de '+series[0].month+' à '+series.at(-1).month+'. Valeurs dans le tableau.');
    const values = series.map(p=>p.value);
    const lo = Math.min(...values), hi = Math.max(...values);
    const first = monthNumber(series[0].month), last = monthNumber(series.at(-1).month);
    let previous;
    for (const p of series) {
      const n = monthNumber(p.month);
      const x = last===first ? 311 : 52+(n-first)*528/(last-first);
      const y = hi===lo ? 85 : 145-(p.value-lo)*122/(hi-lo);
      if (previous && n-previous.n===1) add('line',{x1:previous.x,y1:previous.y,x2:x,y2:y,stroke:'currentColor','stroke-width':2});
      add('circle',{cx:x,cy:y,r:3,fill:'currentColor'});
      previous={x,y,n};
    }
    const label=(x,y,v,align)=>add('text',{x,y,fill:'currentColor','font-size':14,'text-anchor':align},v);
    if (hi===lo) label(48,90,format(lo),'end');
    else { label(48,28,format(hi),'end'); label(48,150,format(lo),'end'); }
    label(52,175,series[0].month,'start');
    if(last!==first)label(580,175,series.at(-1).month,'end');
    chart.replaceChildren(svg);
  }
  function update() {
    const included = new Set(rows.filter(r=>r.dataset.metric===metric.value).map(r=>r.dataset.group));
    for (const option of group.options) option.disabled = !included.has(option.value);
    if (!included.has(group.value)) group.value = included.values().next().value;
    const selection = rows.filter(r=>r.dataset.metric===metric.value && r.dataset.group===group.value);
    const end = Math.max(...selection.map(r=>monthNumber(r.dataset.month)));
    const visible = new Set(selection.filter(r=>!Number(period.value) || monthNumber(r.dataset.month)>end-Number(period.value)));
    rows.forEach(r=>{r.hidden=!visible.has(r);});
    const series = [...visible].map(r=>({month:r.dataset.month,value:Number(r.dataset.value)})).sort((a,b)=>a.month.localeCompare(b.month));
    if (series.length) lineChart(series); else chart.replaceChildren();
    status.textContent = series.length+' observation'+(series.length===1?'':'s')+' sur la période affichée.';
  }
  [metric,group,period].forEach(f=>f.addEventListener('change',update));
  update();
  db.querySelector('.db-filters').hidden=false;
})();

