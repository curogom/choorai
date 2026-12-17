import { normalizeQuery, normalizeSearch } from './fixSearch';

const input = document.querySelector<HTMLInputElement>('#search-input');
const buttons = document.querySelectorAll<HTMLButtonElement>('.category-btn');
const noResults = document.getElementById('no-results');
const cards = Array.from(document.querySelectorAll<HTMLElement>('.issue-card'), card => ({
  card,
  fields: (JSON.parse(card.dataset.search || '[]') as string[]).map(normalizeSearch),
}));

// Only the published terms are indexed. The query stays in the current input.
let category = '';
function filterIssues() {
  const query = normalizeQuery(input?.value ?? '');
  let count = 0;
  for (const { card, fields } of cards) {
    const match = (!category || category === card.dataset.category) &&
      (!query || fields.some(field => field.includes(query)));
    card.style.display = match ? '' : 'none';
    if (match) count++;
  }
  noResults?.classList.toggle('hidden', count > 0);
}

input?.addEventListener('input', filterIssues);
buttons.forEach((button, index) => {
  button.addEventListener('click', () => {
    buttons.forEach(item => {
      const active = item === button;
      item.setAttribute('aria-pressed', String(active));
      for (const name of ['bg-primary/20', 'border-primary/30', 'text-primary']) item.classList.toggle(name, active);
      for (const name of ['bg-surface', 'border-border', 'text-text-secondary']) item.classList.toggle(name, !active);
    });
    category = index === 0 ? '' : button.dataset.category ?? '';
    filterIssues();
  });
});
