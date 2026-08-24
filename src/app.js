// ==========================================================================
// PromptVault & Snippet Deck - Core Application Logic
// ==========================================================================

let prompts = [];
let activeCategory = 'all';
let selectedTags = new Set(); // Multi-tag filter set
let searchQuery = '';
let tagSearchQuery = '';
let selectedPromptForVars = null;
let toastTimer = null;
let userCPM = parseInt(localStorage.getItem('promptvault_cpm') || '200', 10);

// SVG Icon Constants (Clean High-Contrast Minimal Vectors)
const SVG_STAR_OUTLINE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a1a1aa" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
const SVG_STAR_FILLED = `<svg width="15" height="15" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
const SVG_PIN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14l-1.5-6H19V4H5v7h1.5L5 17z"></path></svg>`;
const SVG_PIN_FILLED = `<svg width="13" height="13" viewBox="0 0 24 24" fill="#38bdf8" stroke="#38bdf8" stroke-width="2"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14l-1.5-6H19V4H5v7h1.5L5 17z"></path></svg>`;
const SVG_FIRE = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f97316" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>`;
const SVG_DUPLICATE = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
const SVG_EDIT = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
const SVG_TRASH = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;
const SVG_COPY = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
const SVG_LIGHTNING = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`;
const SVG_TAG = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>`;

// Color Hash Helper for Tag Badges
function getTagColorClass(tag) {
  const classes = ['tag-cyan', 'tag-purple', 'tag-green', 'tag-amber', 'tag-rose'];
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % classes.length;
  return classes[index];
}

// Electron IPC detection
const isElectron = typeof window !== 'undefined' && window.process && window.process.type === 'renderer';
let ipcRenderer = null;
if (isElectron) {
  try {
    ipcRenderer = require('electron').ipcRenderer;
  } catch (e) {
    console.warn('Electron IPC not available, using fallback browser APIs');
  }
}

// DOM Elements
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const tagSearchInput = document.getElementById('tag-search-input');
const tagsListContainer = document.getElementById('tags-list-container');
const promptsListContainer = document.getElementById('prompts-list');
const emptyState = document.getElementById('empty-state');
const promptsCountSpan = document.getElementById('prompts-count');
const favCountSpan = document.getElementById('fav-count');
const btnClearTags = document.getElementById('btn-clear-tags');

// Modals
const modalVars = document.getElementById('modal-vars');
const modalEdit = document.getElementById('modal-edit');
const modalIO = document.getElementById('modal-io');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  loadPrompts();
  initEventListeners();
  renderSidebarTags();
  render();
});

function loadPrompts() {
  const saved = localStorage.getItem('promptvault_data_v1');
  if (saved) {
    try {
      prompts = JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse saved prompts, loading defaults', e);
      prompts = [...DEFAULT_PROMPTS];
    }
  } else {
    prompts = [...DEFAULT_PROMPTS];
    savePrompts();
  }
}

function savePrompts() {
  localStorage.setItem('promptvault_data_v1', JSON.stringify(prompts));
}

// --- Render Sidebar Unique Tags with Multi-Selection ---
function renderSidebarTags() {
  if (!tagsListContainer) return;

  const tagCounts = {};
  prompts.forEach(p => {
    (p.tags || []).forEach(tag => {
      const cleanTag = tag.trim().toLowerCase();
      if (cleanTag) {
        tagCounts[cleanTag] = (tagCounts[cleanTag] || 0) + 1;
      }
    });
  });

  let sortedTags = Object.keys(tagCounts).sort();

  if (tagSearchQuery.trim()) {
    const q = tagSearchQuery.toLowerCase().replace(/^#/, '');
    sortedTags = sortedTags.filter(t => t.includes(q));
  }

  // Clear Tags button visibility
  if (btnClearTags) {
    btnClearTags.classList.toggle('hidden', selectedTags.size === 0);
  }

  tagsListContainer.innerHTML = '';
  if (sortedTags.length === 0) {
    tagsListContainer.innerHTML = `<div style="font-size:11px; color:var(--text-dim); padding:6px 8px;">No tags found</div>`;
    return;
  }

  sortedTags.forEach(tag => {
    const isSelected = selectedTags.has(tag);
    const button = document.createElement('button');
    button.className = `menu-item cat-pill ${isSelected ? 'active' : ''}`;
    button.innerHTML = `
      ${SVG_TAG}
      <span>#${escapeHTML(tag)}</span>
    `;

    button.addEventListener('click', () => {
      if (selectedTags.has(tag)) {
        selectedTags.delete(tag);
      } else {
        selectedTags.add(tag);
      }

      if (selectedTags.size > 0) {
        activeCategory = 'multi-tags';
        document.querySelectorAll('.cat-pill[data-cat="all"], .cat-pill[data-cat="favorites"], .cat-pill[data-cat="most-used"]').forEach(p => p.classList.remove('active'));
      } else {
        activeCategory = 'all';
        const allPill = document.querySelector('.cat-pill[data-cat="all"]');
        if (allPill) allPill.classList.add('active');
      }

      updatePageHeaderTitle();
      renderSidebarTags();
      render();
    });

    tagsListContainer.appendChild(button);
  });
}

function updatePageHeaderTitle() {
  const pageTitleEl = document.getElementById('page-title');
  if (!pageTitleEl) return;

  if (selectedTags.size > 0) {
    const tagArray = Array.from(selectedTags).map(t => '#' + t);
    pageTitleEl.textContent = tagArray.join(' + ');
  } else if (activeCategory === 'all') {
    pageTitleEl.textContent = 'All Prompts';
  } else if (activeCategory === 'favorites') {
    pageTitleEl.textContent = 'Favorites';
  } else if (activeCategory === 'most-used') {
    pageTitleEl.textContent = 'Most Used';
  }
}

// --- Filtering & Rendering Main Prompts ---
function render() {
  const anyUsed = prompts.some(p => (p.usageCount || 0) > 0);

  let filtered = prompts.filter(p => {
    // Multi-Tag or Vault match
    let catMatch = false;
    if (activeCategory === 'multi-tags') {
      if (selectedTags.size === 0) {
        catMatch = true;
      } else {
        const promptTagsLower = (p.tags || []).map(t => t.toLowerCase());
        catMatch = Array.from(selectedTags).every(t => promptTagsLower.includes(t.toLowerCase()));
      }
    } else if (activeCategory === 'all') catMatch = true;
    else if (activeCategory === 'favorites') catMatch = p.favorite;
    else if (activeCategory === 'most-used') {
      catMatch = anyUsed ? (p.usageCount || 0) > 0 : true;
    } else {
      catMatch = true;
    }

    if (!catMatch) return false;

    // Search match
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = p.title.toLowerCase().includes(q);
    const contentMatch = p.content.toLowerCase().includes(q);
    const tagMatch = p.tags && p.tags.some(t => t.toLowerCase().includes(q));
    return titleMatch || contentMatch || tagMatch;
  });

  // Sort: If Most Used category selected, sort by usageCount desc; otherwise pinned first
  if (activeCategory === 'most-used') {
    filtered.sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
  } else {
    filtered.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  }

  // Render cards
  promptsListContainer.innerHTML = '';
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    filtered.forEach(p => {
      promptsListContainer.appendChild(createPromptCardNode(p));
    });
  }

  // Update Footer & Productivity Stats Counters (Exact Character Count & CPM calculation)
  promptsCountSpan.textContent = `${filtered.length} Prompts`;
  const favTotal = prompts.filter(p => p.favorite).length;
  favCountSpan.textContent = `${favTotal} Favorites`;

  const totalCopies = prompts.reduce((acc, p) => acc + (p.usageCount || 0), 0);
  
  let totalSavedSeconds = 0;
  prompts.forEach(p => {
    const usage = p.usageCount || 0;
    if (usage > 0) {
      const charLength = (p.content || '').length;
      const secondsPerCopy = (charLength / (userCPM / 60)) + 4;
      totalSavedSeconds += usage * secondsPerCopy;
    }
  });

  const totalMinutes = Math.round(totalSavedSeconds / 60);
  const timeSavedStr = totalMinutes < 60 ? `${totalMinutes}m` : `${(totalMinutes / 60).toFixed(1)}h`;

  const statCopiesEl = document.getElementById('stat-total-copies');
  const statSavedEl = document.getElementById('stat-time-saved');
  if (statCopiesEl) statCopiesEl.textContent = totalCopies;
  if (statSavedEl) statSavedEl.textContent = timeSavedStr;
}

function createPromptCardNode(p) {
  const card = document.createElement('div');
  card.className = 'prompt-card';

  const vars = extractVariables(p.content);
  const hasVars = vars.length > 0;

  const tagsHTML = (p.tags || []).map(t => {
    const colorClass = getTagColorClass(t.toLowerCase());
    return `<span class="tag-badge ${colorClass}">#${escapeHTML(t)}</span>`;
  }).join('');

  const usageCount = p.usageCount || 0;

  card.innerHTML = `
    <div class="card-header">
      <div class="card-title">${escapeHTML(p.title)}</div>
      <div style="display:flex; align-items:center; gap:6px;">
        ${usageCount > 0 ? `<span class="usage-badge" title="Copied ${usageCount} times">${SVG_FIRE} <span>${usageCount}</span></span>` : ''}
        <button class="card-pin-btn ${p.pinned ? 'is-pinned' : ''}" title="Pin to top in Popover Menu">
          ${p.pinned ? SVG_PIN_FILLED : SVG_PIN}
        </button>
        <button class="card-fav-btn ${p.favorite ? 'is-fav' : ''}" title="Toggle Favorite">
          ${p.favorite ? SVG_STAR_FILLED : SVG_STAR_OUTLINE}
        </button>
      </div>
    </div>
    <div class="card-content-preview">${escapeHTML(p.content)}</div>
    <div class="card-footer">
      <div class="card-tags">
        ${tagsHTML}
        ${hasVars ? `<span class="var-indicator">{ } ${vars.length} vars</span>` : ''}
      </div>
      <div class="card-actions">
        <button class="btn-card-action btn-duplicate-prompt" title="Duplicate Prompt">${SVG_DUPLICATE} Duplicate</button>
        <button class="btn-card-action btn-edit-prompt" title="Edit Prompt">${SVG_EDIT}</button>
        <button class="btn-card-action btn-delete-prompt" title="Delete Prompt">${SVG_TRASH}</button>
        <button class="btn-card-action btn-copy-prompt">
          ${hasVars ? SVG_LIGHTNING + ' Fill & Copy' : SVG_COPY + ' Copy'}
        </button>
      </div>
    </div>
  `;

  // Pin toggle button
  const pinBtn = card.querySelector('.card-pin-btn');
  pinBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    p.pinned = !p.pinned;
    savePrompts();
    render();
    showToast(p.pinned ? 'Pinned to Top' : 'Unpinned');
  });

  // Favorite toggle button
  const favBtn = card.querySelector('.card-fav-btn');
  favBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    p.favorite = !p.favorite;
    savePrompts();
    render();
  });

  // Duplicate button
  const dupBtn = card.querySelector('.btn-duplicate-prompt');
  dupBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    duplicatePrompt(p);
  });

  // Edit Prompt button
  const editBtn = card.querySelector('.btn-edit-prompt');
  editBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openEditModal(p);
  });

  // Delete Prompt Action button
  const deleteBtn = card.querySelector('.btn-delete-prompt');
  deleteBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Delete "${p.title}"?`)) {
      prompts = prompts.filter(item => item.id !== p.id);
      savePrompts();
      renderSidebarTags();
      render();
      showToast('Prompt Deleted');
    }
  });

  // Copy / Fill & Copy button
  const copyBtn = card.querySelector('.btn-copy-prompt');
  copyBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (hasVars) {
      openVarModal(p);
    } else {
      executeCopyPrompt(p);
    }
  });

  // Card body click fallback
  card.addEventListener('click', (e) => {
    if (e.target.closest('.btn-card-action') || e.target.closest('.card-fav-btn') || e.target.closest('.card-pin-btn')) {
      return;
    }
    e.stopPropagation();
    if (hasVars) {
      openVarModal(p);
    } else {
      executeCopyPrompt(p);
    }
  });

  return card;
}

function duplicatePrompt(p) {
  const newPrompt = {
    ...p,
    id: 'custom_' + Date.now(),
    title: p.title + ' (Copy)',
    favorite: false,
    usageCount: 0
  };
  prompts.unshift(newPrompt);
  savePrompts();
  renderSidebarTags();
  render();
  showToast('Prompt Duplicated!');
}

// --- Anti-Cheat & Spam Prevention Engine ---
let lastCopiedPromptId = null;
let lastCopiedTime = 0;
let shieldWarningTimer = null;
const PROMPT_COOLDOWN_MS = 20000; // 20 sec cooldown for same prompt
const GLOBAL_RATE_LIMIT_MS = 3000; // 3 sec global rate limit

function triggerShieldWarning() {
  const shieldEl = document.getElementById('shield-anti-cheat');
  if (!shieldEl) return;

  if (shieldWarningTimer) clearTimeout(shieldWarningTimer);

  shieldEl.classList.remove('active', 'glow-flash');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      shieldEl.classList.add('active', 'glow-flash');
      
      shieldWarningTimer = setTimeout(() => {
        shieldEl.classList.remove('active', 'glow-flash');
      }, 2400);
    });
  });
}

function shouldRecordStats(promptObj) {
  if (!promptObj) return false;
  const now = Date.now();

  // Rule 3: Global Rate Limit (at least 3 sec between any copies)
  if (now - lastCopiedTime < GLOBAL_RATE_LIMIT_MS) {
    return false;
  }

  // Rule 1 & 2: Same prompt cooldown (at least 20 sec if copying same prompt again)
  if (lastCopiedPromptId === promptObj.id && (now - lastCopiedTime < PROMPT_COOLDOWN_MS)) {
    return false;
  }

  lastCopiedPromptId = promptObj.id;
  lastCopiedTime = now;
  return true;
}

function executeCopyPrompt(p) {
  if (shouldRecordStats(p)) {
    p.usageCount = (p.usageCount || 0) + 1;
    savePrompts();
    render();
  } else {
    triggerShieldWarning();
  }
  executeCopy(p.content);
}

// --- Variable Replacement Engine ---
function extractVariables(content) {
  const regex = /\{([^{}]+)\}/g;
  const matches = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    const raw = match[1];
    if (!matches.some(m => m.raw === raw)) {
      if (raw.startsWith('select:')) {
        const options = raw.replace('select:', '').split('|');
        matches.push({ raw, type: 'select', name: options[0], options });
      } else {
        matches.push({ raw, type: 'text', name: raw });
      }
    }
  }
  return matches;
}

function openVarModalById(promptId) {
  const p = prompts.find(item => item.id === promptId);
  if (p) {
    const vars = extractVariables(p.content);
    if (vars.length > 0) {
      openVarModal(p);
    } else {
      executeCopyPrompt(p);
    }
  }
}

function openVarModal(p) {
  selectedPromptForVars = p;
  document.getElementById('var-modal-title').textContent = `Fill Variables: ${p.title}`;
  const container = document.getElementById('var-fields-container');
  container.innerHTML = '';

  const vars = extractVariables(p.content);
  vars.forEach((v, index) => {
    const row = document.createElement('div');
    row.className = 'var-row';

    const labelText = v.name.replace(/_/g, ' ').toUpperCase();
    if (v.type === 'select') {
      const optionsHTML = v.options.map(opt => `<option value="${escapeHTML(opt)}">${escapeHTML(opt)}</option>`).join('');
      row.innerHTML = `
        <label>${escapeHTML(labelText)}</label>
        <select data-var-raw="${escapeHTML(v.raw)}">${optionsHTML}</select>
      `;
    } else {
      let defaultValue = '';
      if (v.name.toLowerCase() === 'date') defaultValue = new Date().toLocaleDateString();
      
      row.innerHTML = `
        <label>${escapeHTML(labelText)}</label>
        <textarea data-var-raw="${escapeHTML(v.raw)}" rows="2" placeholder="Enter ${escapeHTML(v.name)}... (Shift+Enter for new line)">${escapeHTML(defaultValue)}</textarea>
      `;
    }

    container.appendChild(row);
  });

  // Attach input preview listener & Enter key copy shortcut (Shift+Enter for new line)
  container.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('input', updateVarPreview);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (e.shiftKey) {
          return;
        } else {
          e.preventDefault();
          confirmAndCopyVarModal();
        }
      }
    });
  });

  updateVarPreview();
  modalVars.classList.remove('hidden');

  const firstInput = container.querySelector('input, select, textarea');
  if (firstInput) firstInput.focus();
}

function updateVarPreview() {
  if (!selectedPromptForVars) return;
  let text = selectedPromptForVars.content;
  const container = document.getElementById('var-fields-container');
  const fields = container.querySelectorAll('[data-var-raw]');

  fields.forEach(field => {
    const raw = field.getAttribute('data-var-raw');
    const val = field.value || `{${raw}}`;
    text = text.replaceAll(`{${raw}}`, val);
  });

  document.getElementById('var-live-preview').textContent = text;
}

function confirmAndCopyVarModal() {
  const text = document.getElementById('var-live-preview').textContent;
  if (selectedPromptForVars) {
    if (shouldRecordStats(selectedPromptForVars)) {
      selectedPromptForVars.usageCount = (selectedPromptForVars.usageCount || 0) + 1;
      savePrompts();
      render();
    } else {
      triggerShieldWarning();
    }
  }
  modalVars.classList.add('hidden');
  executeCopy(text);
}

// --- Copy & Clipboard Action ---
function executeCopy(text) {
  if (isElectron && ipcRenderer) {
    ipcRenderer.invoke('copy-to-clipboard', text);
    ipcRenderer.invoke('hide-window');
  } else if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.copyToClipboard) {
    window.webkit.messageHandlers.copyToClipboard.postMessage(text);
  } else {
    navigator.clipboard.writeText(text);
  }
  showToast('Copied to Clipboard!');
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  // Replace previous toast so multiple rapid clicks don't stack!
  container.innerHTML = '';

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message.startsWith('✓') ? message : '✓ ' + message;
  container.appendChild(toast);

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.remove();
  }, 2200);
}

// --- Event Listeners Initialization ---
function initEventListeners() {
  const speedSelect = document.getElementById('select-typing-speed');
  if (speedSelect) {
    speedSelect.value = String(userCPM);
    speedSelect.addEventListener('change', (e) => {
      userCPM = parseInt(e.target.value, 10);
      localStorage.setItem('promptvault_cpm', String(userCPM));
      render();
    });
  }

  // Main Search Bar
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.classList.toggle('hidden', !searchQuery);
    render();
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.classList.add('hidden');
    render();
  });

  // Clear Multi-Tags Button
  if (btnClearTags) {
    btnClearTags.addEventListener('click', () => {
      selectedTags.clear();
      activeCategory = 'all';
      const allPill = document.querySelector('.cat-pill[data-cat="all"]');
      if (allPill) {
        document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
        allPill.classList.add('active');
      }
      updatePageHeaderTitle();
      renderSidebarTags();
      render();
    });
  }

  // Sidebar Tag Search Input
  if (tagSearchInput) {
    tagSearchInput.addEventListener('input', (e) => {
      tagSearchQuery = e.target.value;
      renderSidebarTags();
    });
  }

  // Primary Vaults Category Buttons (All Prompts, Favorites, Most Used)
  document.querySelectorAll('.sidebar-nav .cat-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      selectedTags.clear();
      document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.getAttribute('data-cat');
      
      updatePageHeaderTitle();
      renderSidebarTags();
      render();
    });
  });

  // Close Modals when clicking outside (Backdrop Overlay Click)
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeAllModals();
      }
    });
  });

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  // Modal Variable Buttons
  document.getElementById('close-var-modal').addEventListener('click', () => modalVars.classList.add('hidden'));
  document.getElementById('btn-cancel-vars').addEventListener('click', () => modalVars.classList.add('hidden'));
  document.getElementById('btn-copy-vars').addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    confirmAndCopyVarModal();
  });

  // Add / Edit Modal
  const btnAddPrompt = document.getElementById('btn-add-prompt');
  if (btnAddPrompt) {
    btnAddPrompt.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openEditModal(null);
    });
  }
  document.getElementById('close-edit-modal').addEventListener('click', () => modalEdit.classList.add('hidden'));
  document.getElementById('btn-cancel-edit').addEventListener('click', () => modalEdit.classList.add('hidden'));

  // Support Tab key indentation in prompt content editor
  const editContentTextarea = document.getElementById('edit-content');
  if (editContentTextarea) {
    editContentTextarea.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = editContentTextarea.selectionStart;
        const end = editContentTextarea.selectionEnd;
        const val = editContentTextarea.value;
        const indent = '  '; // 2 spaces indentation

        if (e.shiftKey) {
          if (start >= 2 && val.substring(start - 2, start) === indent) {
            editContentTextarea.value = val.substring(0, start - 2) + val.substring(end);
            editContentTextarea.selectionStart = editContentTextarea.selectionEnd = start - 2;
          }
        } else {
          editContentTextarea.value = val.substring(0, start) + indent + val.substring(end);
          editContentTextarea.selectionStart = editContentTextarea.selectionEnd = start + indent.length;
        }
      }
    });
  }

  document.getElementById('btn-save-prompt').addEventListener('click', (e) => {
    e.preventDefault();
    saveEditPromptForm();
  });

  // Import / Export Modal
  document.getElementById('btn-export-import').addEventListener('click', () => modalIO.classList.remove('hidden'));
  const btnHeaderIO = document.getElementById('btn-header-io');
  if (btnHeaderIO) {
    btnHeaderIO.addEventListener('click', () => modalIO.classList.remove('hidden'));
  }

  const btnHeaderClear = document.getElementById('btn-header-clear');
  if (btnHeaderClear) {
    btnHeaderClear.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear all prompts from the vault?')) {
        prompts = [];
        savePrompts();
        renderSidebarTags();
        render();
        showToast('Vault Cleared');
      }
    });
  }

  document.getElementById('close-io-modal').addEventListener('click', () => modalIO.classList.add('hidden'));

  document.getElementById('btn-do-export').addEventListener('click', exportVaultJSON);
  document.getElementById('btn-do-import').addEventListener('click', triggerImport);
  document.getElementById('import-file-input').addEventListener('change', importVaultJSON);

  const btnRemoveSamples = document.getElementById('btn-remove-samples');
  if (btnRemoveSamples) {
    btnRemoveSamples.addEventListener('click', () => {
      if (confirm('Remove initial sample prompts? Your custom created prompts will be kept.')) {
        prompts = prompts.filter(p => p.id && p.id.startsWith('custom_'));
        savePrompts();
        modalIO.classList.add('hidden');
        renderSidebarTags();
        render();
        showToast('Removed Sample Prompts!');
      }
    });
  }

  const btnClearAllVault = document.getElementById('btn-clear-all-vault');
  if (btnClearAllVault) {
    btnClearAllVault.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear ALL prompts from the vault?')) {
        prompts = [];
        savePrompts();
        modalIO.classList.add('hidden');
        renderSidebarTags();
        render();
        showToast('Vault Cleared!');
      }
    });
  }

  document.getElementById('btn-reset-default').addEventListener('click', () => {
    if (confirm('Reset to the initial 50 built-in prompts? Your custom edits will be replaced.')) {
      prompts = [...DEFAULT_PROMPTS];
      savePrompts();
      modalIO.classList.add('hidden');
      renderSidebarTags();
      render();
      showToast('Reset to Default 50 Prompts!');
    }
  });
}

function openEditModal(promptObj) {
  const titleEl = document.getElementById('edit-modal-title');
  const idInput = document.getElementById('edit-prompt-id');
  const titleInput = document.getElementById('edit-title');
  const tagsInput = document.getElementById('edit-tags');
  const contentInput = document.getElementById('edit-content');

  if (promptObj) {
    titleEl.textContent = 'Edit Prompt';
    idInput.value = promptObj.id;
    titleInput.value = promptObj.title;
    tagsInput.value = (promptObj.tags || []).join(', ');
    contentInput.value = promptObj.content;
  } else {
    titleEl.textContent = 'Create New Prompt';
    idInput.value = '';
    titleInput.value = '';
    tagsInput.value = '';
    contentInput.value = '';
  }

  modalEdit.classList.remove('hidden');
}

function saveEditPromptForm() {
  const id = document.getElementById('edit-prompt-id').value;
  const title = document.getElementById('edit-title').value.trim();
  const tagsRaw = document.getElementById('edit-tags').value;
  const content = document.getElementById('edit-content').value.trim();

  if (!title || !content) {
    alert('Please fill out the Title and Prompt content.');
    return;
  }

  const tags = tagsRaw.split(',').map(t => t.trim()).filter(Boolean);

  if (id) {
    const index = prompts.findIndex(p => p.id === id);
    if (index !== -1) {
      prompts[index] = { ...prompts[index], title, tags, content };
    }
  } else {
    const newPrompt = {
      id: 'custom_' + Date.now(),
      title,
      tags,
      content,
      favorite: false,
      pinned: false,
      usageCount: 0
    };
    prompts.unshift(newPrompt);
  }

  savePrompts();
  modalEdit.classList.add('hidden');
  renderSidebarTags();
  render();
  showToast('Prompt Saved!');
}

function exportVaultJSON() {
  const jsonStr = JSON.stringify(prompts, null, 2);
  
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.exportVault) {
    try {
      window.webkit.messageHandlers.exportVault.postMessage(jsonStr);
      return;
    } catch (e) {
      console.warn('Native export handler failed, falling back', e);
    }
  }

  try {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = `promptvault_export_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
    showToast('Vault Exported to JSON!');
  } catch (err) {
    navigator.clipboard.writeText(jsonStr);
    alert('Vault JSON copied to clipboard! Paste into a text file to save.');
  }
}

function triggerImport() {
  if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.importVault) {
    try {
      window.webkit.messageHandlers.importVault.postMessage('open');
      return;
    } catch (e) {
      console.warn('Native import handler failed, falling back', e);
    }
  }
  const fileInput = document.getElementById('import-file-input');
  if (fileInput) fileInput.click();
}

function importVaultJSON(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    loadNativeImportJSON(event.target.result);
  };
  reader.readAsText(file);
}

function loadNativeImportJSON(jsonString) {
  try {
    const imported = JSON.parse(jsonString);
    if (Array.isArray(imported)) {
      prompts = imported;
      savePrompts();
      modalIO.classList.add('hidden');
      renderSidebarTags();
      render();
      showToast('Vault Imported Successfully!');
    } else {
      alert('Invalid vault JSON format.');
    }
  } catch (err) {
    alert('Error parsing JSON file.');
  }
}

function closeAllModals() {
  modalVars.classList.add('hidden');
  modalEdit.classList.add('hidden');
  modalIO.classList.add('hidden');
}

function escapeHTML(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}
