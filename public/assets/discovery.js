(() => {
  const search = document.querySelector('#discovery-search');
  const category = document.querySelector('#discovery-category');
  if (!search || !category) return;
  const cards = [...document.querySelectorAll('[data-search]')];
  const count = document.querySelector('#results-count');
  const empty = document.querySelector('#no-results');
  const update = () => {
    const terms = search.value.normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const card of cards) {
      const haystack = card.dataset.search.normalize('NFKC').toLocaleLowerCase();
      const show = terms.every(term => haystack.includes(term)) && (!category.value || card.dataset.categories.split('|').includes(category.value));
      card.hidden = !show;
      if (show) n++;
    }
    count.textContent = `${n} / ${cards.length}`;
    empty.hidden = n !== 0;
  };
  search.addEventListener('input', update);
  category.addEventListener('change', update);
  update();
})();
