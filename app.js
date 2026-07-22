/* ============================================================
   TravelMate AI — Frontend Application Logic
   ============================================================ */

(() => {
  'use strict';

  // ----- API Endpoint -----
  const API_URL = '/api/plan';

  // ----- DOM References -----
  const planForm          = document.getElementById('planForm');
  const queryInput        = document.getElementById('queryInput');
  const submitBtn         = document.getElementById('submitBtn');
  const btnText           = submitBtn.querySelector('.btn-text');
  const btnLoader         = submitBtn.querySelector('.btn-loader');

  const loadingSection    = document.getElementById('loadingSection');
  const loadingStatus     = document.getElementById('loadingStatus');

  const flashcardDeckSection = document.getElementById('flashcardDeckSection');
  const deckContainer        = document.getElementById('deckContainer');

  const errorSection      = document.getElementById('errorSection');
  const errorMessage      = document.getElementById('errorMessage');
  const retryBtn          = document.getElementById('retryBtn');

  const chips             = document.querySelectorAll('.chip');

  // ----- State -----
  let lastQuery = '';
  let loadingInterval = null;

  // Loading status messages cycle
  const LOADING_MESSAGES = [
    'Analyzing your preferences',
    'Checking weather conditions',
    'Searching top attractions',
    'Calculating your budget',
    'Finding the best flights',
    'Building your day-by-day plan',
    'Adding finishing touches'
  ];

  // ============================================================
  // Event Listeners
  // ============================================================

  planForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = queryInput.value.trim();
    if (!query) return;
    lastQuery = query;
    handlePlan(query);
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const query = chip.dataset.query;
      queryInput.value = query;
      lastQuery = query;
      handlePlan(query);
    });
  });

  retryBtn.addEventListener('click', () => {
    if (lastQuery) handlePlan(lastQuery);
  });

  // ============================================================
  // Main Flow
  // ============================================================

  async function handlePlan(query) {
    clearResults();
    showLoading();
    startLoadingAnimation();

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `Server responded with ${res.status}`);
      }

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Hide loading
      stopLoadingAnimation();
      hide(loadingSection);

      // Render Unified Flashcard Deck
      if (data.itinerary) {
        // Fallback mapper: AI sometimes returns fields at root instead of inside itinerary
        if (!data.itinerary.budget_breakdown && data.budget && data.budget.breakdown) {
          data.itinerary.budget_breakdown = data.budget.breakdown;
        }
        if (!data.itinerary.duration && data.itinerary.days) {
          data.itinerary.duration = data.itinerary.days + ' Days';
        }
        if (!data.itinerary.budget && data.budget && data.budget.total) {
          data.itinerary.budget = (data.weather?.currency || data.itinerary.currency || '$') + formatNumber(data.budget.total);
        }

        renderDeck(data.itinerary);
        show(flashcardDeckSection);
      }

      // Scroll to deck
      smoothScrollTo(flashcardDeckSection);

    } catch (err) {
      stopLoadingAnimation();
      hide(loadingSection);
      showError(err.message || 'Something went wrong. Please try again.');
    } finally {
      hideLoading();
    }
  }

  // ============================================================
  // Loading Animation
  // ============================================================

  function startLoadingAnimation() {
    show(loadingSection);
    let msgIndex = 0;
    loadingStatus.textContent = LOADING_MESSAGES[0];

    loadingInterval = setInterval(() => {
      msgIndex = (msgIndex + 1) % LOADING_MESSAGES.length;
      loadingStatus.style.opacity = '0';
      setTimeout(() => {
        loadingStatus.textContent = LOADING_MESSAGES[msgIndex];
        loadingStatus.style.opacity = '1';
      }, 300);
    }, 2500);
  }

  function stopLoadingAnimation() {
    if (loadingInterval) {
      clearInterval(loadingInterval);
      loadingInterval = null;
    }
  }

  // ============================================================
  // Rendering Helpers
  // ============================================================

  /* --- Unified Flashcard Deck --- */

  const BUDGET_CATEGORIES = {
    transport:      { label: 'Transport',      icon: 'fa-plane',       cls: 'budget-fill--transport' },
    accommodation:  { label: 'Accommodation',  icon: 'fa-bed',         cls: 'budget-fill--accommodation' },
    food:           { label: 'Food & Dining',   icon: 'fa-utensils',   cls: 'budget-fill--food' },
    activities:     { label: 'Activities',      icon: 'fa-ticket',      cls: 'budget-fill--activities' },
    misc:           { label: 'Miscellaneous',   icon: 'fa-ellipsis',    cls: 'budget-fill--misc' },
  };

  function renderDeck(itinerary) {
    deckContainer.innerHTML = '';
    let idx = 0;

    // Helper to create a card
    const createCard = (frontHtml, backHtml) => {
      const card = document.createElement('div');
      card.className = 'flash-card';
      card.style.animationDelay = `${(idx++) * 0.1}s`;
      card.innerHTML = `
        <div class="flash-card-inner">
          <div class="flash-card-front">
            ${frontHtml}
            <div style="font-size: 0.9rem; color: var(--cyan); display: flex; align-items: center; gap: 0.5rem; margin-top: auto;"><i class="fa-solid fa-hand-pointer"></i> Click to flip</div>
          </div>
          <div class="flash-card-back">
            ${backHtml}
          </div>
        </div>
      `;
      card.addEventListener('click', () => card.classList.toggle('is-flipped'));
      deckContainer.appendChild(card);
    };

    // 1. Overview Card
    createCard(
      `
        <div style="height:140px; border-radius: 12px 12px 0 0; overflow:hidden; margin: -1.5rem -1.5rem 1rem -1.5rem;">
          <img src="https://loremflickr.com/400/200/${encodeURIComponent(itinerary.destination || 'travel')},city/all" style="width:100%; height:100%; object-fit: cover;" alt="Destination" onerror="this.style.display='none'" />
        </div>
        <div class="day-title" style="font-size:1.4rem; margin-bottom:0.5rem;">${escapeHtml(itinerary.destination || 'Destination')}</div>
        <div class="day-subtitle" style="margin-bottom:2rem;">Trip Overview</div>
      `,
      `
        <div class="day-card-header" style="position: sticky; top: 0; background: rgba(10, 10, 26, 0.95); z-index: 10;">
          <div class="day-title" style="flex:1;">Overview</div>
          <div style="font-size: 0.8rem; color: var(--cyan); cursor: pointer;"><i class="fa-solid fa-rotate-left"></i> Flip back</div>
        </div>
        <div class="activities-list" style="padding: 1.5rem; text-align: left;">
          <h4 style="color: var(--cyan); margin-bottom: 0.5rem;"><i class="fa-solid fa-calendar-days"></i> Duration</h4>
          <p style="font-size: 0.9rem; color: var(--text-dim); margin-bottom: 1.5rem;">${escapeHtml(itinerary.duration || 'Unknown')}</p>
          <h4 style="color: var(--cyan); margin-bottom: 0.5rem;"><i class="fa-solid fa-wallet"></i> Estimated Budget</h4>
          <p style="font-size: 0.9rem; color: var(--text-dim); margin-bottom: 1.5rem;">${escapeHtml(itinerary.budget || 'Unknown')}</p>
        </div>
      `
    );

    // 2. Day Cards
    if (itinerary.days && itinerary.days.length) {
      itinerary.days.forEach((day, i) => {
        const activitiesHtml = (day.activities || []).map((a) => `
          <div class="activity-item">
            <div class="activity-time">${escapeHtml(a.time || '')}</div>
            <div class="activity-icon">${a.icon || '📍'}</div>
            <div class="activity-body">
              <div class="activity-name">${escapeHtml(a.activity || '')}</div>
              <div class="activity-desc">${escapeHtml(a.description || '')}</div>
            </div>
            ${a.cost ? `<div class="activity-cost">${escapeHtml(a.cost)}</div>` : ''}
          </div>
        `).join('');

        createCard(
          `
            <div class="day-badge" style="margin-bottom:1.5rem; width:64px; height:64px; font-size:1.6rem;">${day.day || i + 1}</div>
            <div class="day-title" style="font-size:1.4rem; margin-bottom:0.5rem;">${escapeHtml(day.title || `Day ${day.day || i + 1}`)}</div>
            <div class="day-subtitle" style="margin-bottom:2rem;">${(day.activities || []).length} activities planned</div>
          `,
          `
            <div class="day-card-header" style="position: sticky; top: 0; background: rgba(10, 10, 26, 0.95); z-index: 10;">
              <div class="day-title" style="flex:1;">Day ${day.day || i + 1} Plan</div>
              <div style="font-size: 0.8rem; color: var(--cyan); cursor: pointer;"><i class="fa-solid fa-rotate-left"></i> Flip back</div>
            </div>
            <div class="activities-list">
              ${activitiesHtml}
            </div>
          `
        );
      });
    }

    // 3. Budget Breakdown Card
    if (itinerary.budget_breakdown) {
      const breakdown = itinerary.budget_breakdown;
      const entries = Object.entries(breakdown).filter(([, v]) => typeof v === 'number');
      const total = entries.reduce((s, [, v]) => s + v, 0);
      const maxVal = Math.max(...entries.map(([, v]) => v), 1);
      const currency = detectCurrency(total);

      let barsHtml = entries.map(([key, value]) => {
        const cat = BUDGET_CATEGORIES[key] || { label: capitalize(key), icon: 'fa-circle', cls: 'budget-fill--misc' };
        const pct = Math.round((value / maxVal) * 100);
        return `
          <div class="budget-row" style="margin-bottom: 1rem;">
            <div class="budget-label-row" style="display:flex; justify-content:space-between; font-size: 0.85rem; margin-bottom: 0.4rem;">
              <span class="budget-cat"><i class="fa-solid ${cat.icon}"></i> ${cat.label}</span>
              <span class="budget-amount" style="color:var(--cyan); font-weight: 600;">${currency}${formatNumber(value)}</span>
            </div>
            <div class="budget-track" style="height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden;">
              <div class="budget-fill ${cat.cls}" data-width="${pct}" style="height: 100%; border-radius: 3px; width: ${pct}%; background: var(--cyan);"></div>
            </div>
          </div>
        `;
      }).join('');

      createCard(
        `
          <div class="day-badge" style="margin-bottom:1.5rem; width:64px; height:64px; font-size:1.6rem; background: linear-gradient(135deg, #10b981, #3b82f6);"><i class="fa-solid fa-chart-pie"></i></div>
          <div class="day-title" style="font-size:1.4rem; margin-bottom:0.5rem;">Budget Breakdown</div>
          <div class="day-subtitle" style="margin-bottom:2rem;">Total: ${currency}${formatNumber(total)}</div>
        `,
        `
          <div class="day-card-header" style="position: sticky; top: 0; background: rgba(10, 10, 26, 0.95); z-index: 10;">
            <div class="day-title" style="flex:1;">Budget Details</div>
            <div style="font-size: 0.8rem; color: var(--cyan); cursor: pointer;"><i class="fa-solid fa-rotate-left"></i> Flip back</div>
          </div>
          <div class="activities-list" style="padding: 1.5rem; text-align: left;">
            ${barsHtml}
          </div>
        `
      );
    }

    // 4. Tips Card
    if (itinerary.tips && itinerary.tips.length) {
      const tipsHtml = itinerary.tips.map(tip => `
        <div style="display: flex; gap: 1rem; margin-bottom: 1.25rem; font-size: 0.9rem; color: var(--text-dim); text-align: left;">
          <div style="color: #f59e0b;"><i class="fa-solid fa-lightbulb"></i></div>
          <div style="line-height: 1.5;">${escapeHtml(tip)}</div>
        </div>
      `).join('');

      createCard(
        `
          <div class="day-badge" style="margin-bottom:1.5rem; width:64px; height:64px; font-size:1.6rem; background: linear-gradient(135deg, #f59e0b, #ef4444);"><i class="fa-solid fa-lightbulb"></i></div>
          <div class="day-title" style="font-size:1.4rem; margin-bottom:0.5rem;">Travel Tips</div>
          <div class="day-subtitle" style="margin-bottom:2rem;">Local suggestions</div>
        `,
        `
          <div class="day-card-header" style="position: sticky; top: 0; background: rgba(10, 10, 26, 0.95); z-index: 10;">
            <div class="day-title" style="flex:1;">Tips & Hacks</div>
            <div style="font-size: 0.8rem; color: var(--cyan); cursor: pointer;"><i class="fa-solid fa-rotate-left"></i> Flip back</div>
          </div>
          <div class="activities-list" style="padding: 1.5rem;">
            ${tipsHtml}
          </div>
        `
      );
    }
  }

  // ============================================================
  // UI State Helpers
  // ============================================================

  function showLoading() {
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline-flex';
  }

  function hideLoading() {
    submitBtn.disabled = false;
    btnText.style.display = 'inline-flex';
    btnLoader.style.display = 'none';
  }

  function clearResults() {
    hide(loadingSection);
    hide(flashcardDeckSection);
    hide(errorSection);
    deckContainer.innerHTML = '';
  }

  function showError(message) {
    errorMessage.textContent = message;
    show(errorSection);
    smoothScrollTo(errorSection);
  }

  function show(el) { el.hidden = false; }
  function hide(el) { el.hidden = true; }

  function smoothScrollTo(el) {
    setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  }

  // ============================================================
  // Utilities
  // ============================================================

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function formatNumber(n) {
    return Number(n).toLocaleString('en-IN');
  }

  function detectCurrency(total) {
    const q = (lastQuery || '').toLowerCase();
    if (q.includes('$') || q.includes('dollar') || q.includes('usd') || q.includes('euro') || q.includes('€')) {
      if (q.includes('euro') || q.includes('€')) return '€';
      return '$';
    }
    return '₹';
  }
})();
