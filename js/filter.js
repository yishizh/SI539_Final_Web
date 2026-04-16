/**
 * filter.js – Mise en Place
 * Category filtering for the recipe directory (recipes.html).
 *
 * How it works:
 *   - Each .recipe-card has a `data-category` attribute (e.g. "breakfast").
 *   - Each .filter-btn has a `data-filter` attribute matching a category,
 *     or "all" to show everything.
 *   - Clicking a button:
 *       1. Marks that button as active (aria-pressed="true").
 *       2. Adds the `.is-hidden` class to cards that don't match.
 *       3. Updates the live-region count so screen readers announce the result.
 */

'use strict';

/* ─── Helpers ───────────────────────────────────────────────────────────── */

/**
 * Returns all .recipe-card elements on the page.
 * @returns {NodeListOf<HTMLElement>}
 */
function getCards() {
  return document.querySelectorAll('.recipe-card');
}

/**
 * Returns all .filter-btn elements on the page.
 * @returns {NodeListOf<HTMLButtonElement>}
 */
function getFilterButtons() {
  return document.querySelectorAll('.filter-btn');
}

/* ─── Core filter logic ─────────────────────────────────────────────────── */

/**
 * Shows cards matching `category`; hides all others.
 * "all" clears all filters and shows every card.
 *
 * @param {string} category - value of data-filter on the clicked button
 */
function filterCards(category) {
  const cards = getCards();
  let visibleCount = 0;

  cards.forEach((card) => {
    const cardCategory = card.dataset.category || '';
    const shouldShow   = category === 'all' || cardCategory === category;

    card.classList.toggle('is-hidden', !shouldShow);

    if (shouldShow) visibleCount++;
  });

  updateResultsCount(visibleCount);
}

/**
 * Updates the aria-live results count region.
 *
 * @param {number} count - number of currently visible recipe cards
 */
function updateResultsCount(count) {
  const countEl = document.querySelector('.results-count');
  if (!countEl) return;

  const noun = count === 1 ? 'recipe' : 'recipes';
  countEl.textContent = `(${count} ${noun} found)`;
}

/* ─── Button state management ───────────────────────────────────────────── */

/**
 * Marks the clicked button as active and deactivates all others.
 * Keeps both the `.active` CSS class and the `aria-pressed` attribute
 * in sync — the class drives visual styles, the attribute drives
 * assistive technology announcements.
 *
 * @param {HTMLButtonElement} activeButton
 */
function setActiveButton(activeButton) {
  getFilterButtons().forEach((btn) => {
    const isActive = btn === activeButton;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

/* ─── Event wiring ──────────────────────────────────────────────────────── */

/**
 * Attaches click listeners to all .filter-btn elements.
 */
function initFilters() {
  const buttons = getFilterButtons();

  if (!buttons.length) return; // guard: only runs on pages with filter buttons

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      setActiveButton(btn);
      filterCards(filter);
    });
  });

  // Set initial count to reflect all visible cards on page load
  updateResultsCount(getCards().length);
}

/* ─── Init ──────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', initFilters);
