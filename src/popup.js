// ==========================================================================
// PromptVault Menu Bar Popover - Quick Search Logic & Tabs
// ==========================================================================

let prompts = [];
let selectedIndex = 0;
let activeTab = 'most-used';

const SVG_FIRE = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>`;
const SVG_PIN = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14l-1.5-6H19V4H5v7h1.5L5 17z"></path></svg>`;

document.addEventListener('DOMContentLoaded', () => {
  loadPrompts();
  initPopupEvents();
  renderTopResults('');
});

function loadPrompts() {
  const saved = localStorage.getItem('promptvault_data_v1');
  if (saved) {
    try {
      prompts = JSON.parse(saved);
    } catch (e) {
      prompts = [...DEFAULT_PROMPTS];
    }
  } else {
    prompts = [...DEFAULT_PROMPTS];
  }
}

function extractVariables(content) {
  const regex = /\{([^{}]+)\}/g;
  const matches = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    const raw = match[1];
    if (!matches.some(m => m.raw === raw)) {
      matches.push(raw);
    }
  }
  return matches;
}

function renderTopResults(query) {
  const container = document.getElementById('popup-results');
  if (!container) return;

  const q = query.trim().toLowerCase();

  // 1. Filter by search query & activeTab
  let filtered = prompts.filter(p => {
    // Search query filter
    if (q) {
      const titleMatch = p.title.toLowerCase().includes(q);
      const contentMatch = p.content.toLowerCase().includes(q);
      const tagMatch = p.tags && p.tags.some(t => t.toLowerCase().includes(q));
      if (!titleMatch && !contentMatch && !tagMatch) return false;
    }

    // Active Tab Filter
    if (activeTab === 'pinned') {
      return p.pinned === true;
    } else {
      // most-used
      return true;
    }
  });

  // 2. Sort by usageCount descending for both Pinned and Most Used!
  filtered.sort((a, b) => {
    const usageA = a.usageCount || 0;
    const usageB = b.usageCount || 0;
    return usageB - usageA;
  });

  // Limit to Top 3 results
  const top3 = filtered.slice(0, 3);
  selectedIndex = 0;

  container.innerHTML = '';
  if (top3.length === 0) {
    const emptyMsg = activeTab === 'pinned' ? 'No pinned prompts found' : 'No matching prompts';
    container.innerHTML = `<div class="popup-empty">${emptyMsg}</div>`;
    return;
  }

  top3.forEach((p, idx) => {
    const card = document.createElement('div');
    card.className = `popup-card ${idx === 0 ? 'selected' : ''}`;
    card.setAttribute('data-id', p.id);

    const vars = extractVariables(p.content);
    const varBadgeHTML = vars.length > 0 
      ? `<span class="popup-card-badge" title="Has ${vars.length} dynamic variables. Press Cmd+Enter to fill.">{ } ${vars.length} vars</span>`
      : '';

    const slotBadge = `<span class="popup-slot-badge">⌘${idx + 1}</span>`;
    const usageCount = p.usageCount || 0;
    const usageBadge = usageCount > 0 
      ? `<span class="usage-badge" title="Copied ${usageCount} times">${SVG_FIRE} <span>${usageCount}</span></span>`
      : '';
    const pinBadge = p.pinned ? `<span title="Pinned">${SVG_PIN}</span>` : '';

    card.innerHTML = `
      <div class="popup-card-header">
        <div class="popup-card-title">
          ${slotBadge} ${pinBadge} ${usageBadge} ${escapeHTML(p.title)}
        </div>
        ${varBadgeHTML}
      </div>
      <div class="popup-card-snippet">${escapeHTML(p.content)}</div>
    `;

    // Click on badge specifically opens main app var filler
    const badgeEl = card.querySelector('.popup-card-badge');
    if (badgeEl) {
      badgeEl.addEventListener('click', (e) => {
        e.stopPropagation();
        openMainAppWithVars(p.id);
      });
    }

    card.addEventListener('click', () => {
      copyAndClose(p);
    });

    container.appendChild(card);
  });
}

function copyAndClose(promptObj) {
  promptObj.usageCount = (promptObj.usageCount || 0) + 1;
  localStorage.setItem('promptvault_data_v1', JSON.stringify(prompts));

  const text = promptObj.content;
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.copyToClipboard) {
    window.webkit.messageHandlers.copyToClipboard.postMessage(text);
  } else {
    navigator.clipboard.writeText(text);
  }

  showPopupToast('Copied to Clipboard!');

  setTimeout(() => {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.closePopover) {
      window.webkit.messageHandlers.closePopover.postMessage('close');
    }
  }, 280);
}

function showPopupToast(message) {
  let toast = document.getElementById('popup-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'popup-toast';
    toast.style.cssText = `
      position: absolute;
      bottom: 28px;
      left: 50%;
      transform: translateX(-50%);
      background: #18181b;
      border: 1px solid #f59e0b;
      color: #ffffff;
      padding: 5px 14px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      box-shadow: 0 4px 16px rgba(0,0,0,0.6);
      z-index: 9999;
      pointer-events: none;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = '✓ ' + message;
}

function openMainAppWithVars(promptId) {
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.openMainAppWithVars) {
    window.webkit.messageHandlers.openMainAppWithVars.postMessage(promptId);
  } else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.closePopover) {
    window.webkit.messageHandlers.closePopover.postMessage('close');
  }
}

function focusSearch() {
  loadPrompts();
  const input = document.getElementById('popup-input');
  if (input) {
    input.value = '';
    input.focus();
    renderTopResults('');
  }
}

function initPopupEvents() {
  const input = document.getElementById('popup-input');

  // Tab Toggle Buttons
  document.querySelectorAll('.popup-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.popup-tab').forEach(b => b.classList.remove('active'));
      tabBtn.classList.add('active');
      activeTab = tabBtn.getAttribute('data-tab');
      renderTopResults(input ? input.value : '');
    });
  });

  if (input) {
    input.addEventListener('input', (e) => {
      renderTopResults(e.target.value);
    });

    input.addEventListener('keydown', (e) => {
      const cards = document.querySelectorAll('.popup-card');

      // Support Cmd+1, Cmd+2, Cmd+3 quick slot copy
      if (e.metaKey || e.ctrlKey) {
        if (['1', '2', '3'].includes(e.key)) {
          e.preventDefault();
          const slotIdx = parseInt(e.key, 10) - 1;
          if (cards.length > slotIdx) {
            const id = cards[slotIdx].getAttribute('data-id');
            const found = prompts.find(p => p.id === id);
            if (found) copyAndClose(found);
          }
          return;
        }
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cards.length > 0) {
          selectedIndex = (selectedIndex + 1) % cards.length;
          updateSelectedCard(cards);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cards.length > 0) {
          selectedIndex = (selectedIndex - 1 + cards.length) % cards.length;
          updateSelectedCard(cards);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (cards.length > 0 && selectedIndex < cards.length) {
          const id = cards[selectedIndex].getAttribute('data-id');
          const found = prompts.find(p => p.id === id);
          if (found) {
            if (e.metaKey || e.ctrlKey || e.shiftKey) {
              openMainAppWithVars(found.id);
            } else {
              copyAndClose(found);
            }
          }
        }
      }
    });
  }
}

function updateSelectedCard(cards) {
  cards.forEach((c, idx) => {
    c.classList.toggle('selected', idx === selectedIndex);
  });
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}
