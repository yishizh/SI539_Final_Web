/**
 * main.js – Mise en Place
 * Shared behaviour loaded on every page:
 *   - Accessible hamburger / mobile navigation toggle
 *   - Footer year auto-update
 */

'use strict';

/* ─── Constants ─────────────────────────────────────────────────────────── */

/**
 * Selector covering every element that can receive keyboard focus,
 * used by the focus-trap to find the boundary elements.
 */
const FOCUSABLE_SELECTORS =
  'a[href], button:not([disabled]), input:not([disabled]), ' +
  'select:not([disabled]), textarea:not([disabled]), ' +
  '[tabindex]:not([tabindex="-1"])';

/* ─── Helpers ───────────────────────────────────────────────────────────── */

/**
 * Returns all currently focusable elements inside `container`.
 * Filters out anything hidden by display:none or visibility:hidden so
 * the trap doesn't land focus on an invisible element.
 *
 * @param {Element} container
 * @returns {Element[]}
 */
function getFocusable(container) {
  return [...container.querySelectorAll(FOCUSABLE_SELECTORS)].filter((el) => {
    const s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden';
  });
}

/* ─── Hamburger / nav ───────────────────────────────────────────────────── */

/**
 * Opens the mobile nav:
 *   1. Adds .nav-open to <nav id="main-nav">  →  CSS reveals the list
 *   2. Flips aria-expanded to "true"
 *   3. Updates the button label for screen-reader users
 *   4. Moves focus to the first nav link so keyboard users are inside the menu
 *
 * @param {HTMLElement}      nav - the <nav id="main-nav"> element
 * @param {HTMLButtonElement} btn - the .hamburger button
 */
function openNav(nav, btn) {
  nav.classList.add('nav-open');
  btn.setAttribute('aria-expanded', 'true');
  btn.setAttribute('aria-label', 'Close navigation menu');

  // Skip the button itself; move focus to the first link in the list
  const firstLink = getFocusable(nav).find((el) => el !== btn);
  if (firstLink) firstLink.focus();
}

/**
 * Closes the mobile nav.
 *
 * @param {HTMLElement}      nav
 * @param {HTMLButtonElement} btn
 * @param {boolean} [returnFocus=true] - pass false for pointer-triggered closes
 *   (clicking a link or outside click) where the browser already handles focus.
 */
function closeNav(nav, btn, returnFocus = true) {
  nav.classList.remove('nav-open');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', 'Open navigation menu');
  if (returnFocus) btn.focus();
}

/**
 * Wires up the complete accessible hamburger pattern:
 *
 *   Click   → toggle open/closed
 *   Escape  → close + return focus to button
 *   Tab     → trapped inside <nav> while open; wraps last→first
 *   Shift+Tab → wraps first→last
 *   Outside click → close (no focus return needed)
 *
 * All behaviour is guarded by `nav.classList.contains('nav-open')` so
 * the keyboard handlers are inert at tablet+ width even though they
 * remain registered (desktop hides the button and shows the list normally).
 */
function initNav() {
  const btn = document.querySelector('.hamburger');
  const nav = document.getElementById('main-nav');

  if (!btn || !nav) return;

  /* ── 1. Click: toggle ───────────────────────── */
  btn.addEventListener('click', () => {
    if (nav.classList.contains('nav-open')) {
      // Button already has focus after a click — no need to re-focus it
      closeNav(nav, btn, false);
    } else {
      openNav(nav, btn);
    }
  });

  /* ── 2. Escape: close + return focus ────────── */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!nav.classList.contains('nav-open')) return;
    closeNav(nav, btn);
  });

  /* ── 3. Outside click: close ─────────────────── */
  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('nav-open')) return;
    if (!nav.contains(e.target)) {
      closeNav(nav, btn, false);
    }
  });

  /* ── 4. Focus trap ───────────────────────────── */
  nav.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    if (!nav.classList.contains('nav-open')) return;

    const focusable = getFocusable(nav);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (e.shiftKey) {
      // Shift+Tab from first element → jump to last
      if (active === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      // Tab from last element → jump to first
      if (active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ─── Footer year ───────────────────────────────────────────────────────── */

/**
 * Writes the current four-digit year into any element with id="footer-year".
 */
function setFooterYear() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/* ─── Back-to-top button ────────────────────────────────────────────────── */

/**
 * Creates a fixed "back to top" button that fades in after the user scrolls
 * past 300 px. Clicking it smoothly scrolls to the top (or instantly when
 * prefers-reduced-motion is set).
 */
function initBackToTop() {
  const btn = document.createElement('button');
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '&#8679;'; // ↑ upward arrow

  document.body.appendChild(btn);

  const THRESHOLD = 300;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('is-visible', window.scrollY > THRESHOLD);
  }, { passive: true });

  btn.addEventListener('click', () => {
    const reducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  });
}

/* ─── Init ──────────────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  setFooterYear();
  initBackToTop();
});
