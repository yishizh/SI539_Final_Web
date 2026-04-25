'use strict';

function getCards() {
  return document.querySelectorAll('.recipe-card');
}

function getFilterButtons() {
  return document.querySelectorAll('.filter-btn');
}

/**
 * Shows cards matching `category`; hides all others via .hidden.
 * "all" clears all filters and shows every card.
 */
function filterCards(category) {
  const cards = getCards();
  const total = cards.length;
  let visible = 0;

  cards.forEach((card) => {
    const match = category === 'all' || card.dataset.category === category;
    card.classList.toggle('hidden', !match);
    if (match) visible++;
  });

  updateLiveRegion(category, visible, total);
}

/**
 * Announces the filtered count to screen readers via the aria-live region.
 * Resets to empty text when "all" is selected.
 */
function updateLiveRegion(category, visible, total) {
  const region = document.querySelector('[aria-live="polite"].sr-only');
  if (!region) return;

  region.textContent = category === 'all'
    ? ''
    : `Showing ${visible} of ${total} recipes`;
}

/**
 * Marks `activeButton` as pressed; removes active state from all others.
 */
function setActiveButton(activeButton) {
  getFilterButtons().forEach((btn) => {
    const isActive = btn === activeButton;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

function initFilters() {
  const buttons = getFilterButtons();
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      setActiveButton(btn);
      filterCards(filter);
    });
  });
}

document.addEventListener('DOMContentLoaded', initFilters);
