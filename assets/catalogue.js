(() => {
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim();
  for (const catalog of document.querySelectorAll('[data-catalogue]')) {
    const filters = catalog.querySelector('.cat-filters');
    const search = filters.querySelector('[data-query]');
    const selects = Array.from(filters.querySelectorAll('select'));
    const clear = catalog.querySelector('[data-reset]');
    const rows = Array.from(catalog.querySelectorAll('.cat-item'), row => ({
      row, text: normalize(row.textContent)
    }));
    function update() {
      let total = 0;
      const terms = normalize(search.value).split(/\s+/).filter(Boolean);
      for (const {row,text} of rows) {
        row.hidden = !terms.every(term => text.includes(term)) || !selects.every(select => !select.value || row.dataset[select.dataset.field] === select.value);
        if (!row.hidden) total++;
      }
      catalog.querySelector('[data-total]').textContent = total+' '+catalog.dataset.noun+(total>1?'s':'');
      catalog.querySelector('[data-empty]').hidden = total !== 0;
      clear.hidden = !search.value && !selects.some(select=>select.value);
    }
    filters.hidden = false;
    search.addEventListener('input',update);
    selects.forEach(select=>select.addEventListener('change',update));
    clear.addEventListener('click',()=>{search.value=''; selects.forEach(select=>select.value=''); update(); search.focus();});
  }

  for (const widget of document.querySelectorAll('[data-workshop]')) {
    const cells = Array.from(widget.querySelectorAll('[data-cell]'));
    const target = widget.querySelector('[data-target]');
    const next = widget.querySelector('[data-next]');
    const status = widget.querySelector('[data-step]');
    let low, high, count;
    function reset() {
      low=0; high=cells.length-1; count=0;
      cells.forEach(cell=>cell.removeAttribute('data-state'));
      next.disabled=false;
      status.textContent='Objectif : trouver '+target.value+'. Le premier intervalle couvre tout le tableau.';
    }
    function compare() {
      const middle=Math.floor((low+high)/2);
      const value=Number(cells[middle].dataset.cell);
      const goal=Number(target.value);
      count++;
      const prefix='Comparaison '+count+' : ';
      if (value===goal) {
        cells[middle].dataset.state='found';
        status.textContent=prefix+value+' est la valeur recherchée, à la position '+(middle+1)+'.';
        next.disabled=true;
        return;
      }
      const moveRight = value<goal;
      if (moveRight) low=middle+1;
      else high=middle-1;
      cells.forEach((cell,i)=>cell.dataset.state=i<low||i>high?'out':'active');
      const message=prefix+value+(moveRight?' est inférieur à ':' est supérieur à ')+goal+'. ';
      status.textContent=message+(low>high?'L’intervalle est vide. La valeur est absente.':'On conserve les valeurs de '+cells[low].textContent+' à '+cells[high].textContent+'.');
      next.disabled=low>high;
    }
    target.addEventListener('change',reset);
    next.addEventListener('click',compare);
    widget.querySelector('[data-restart]').addEventListener('click',reset);
    widget.querySelector('[data-workshop-controls]').hidden=false;
    reset();
  }
})();
