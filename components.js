/* ============================================
   FOLIO — COMPONENTS.JS
   All UI component factory functions
   Each component is a self-contained renderer
============================================ */

"use strict";

const AddBookComponent = (() => {
  let selectedStatus = "want";
  let selectedRating = 0;

  function render(container, onAdd) {
    container.innerHTML = `
      <div class="add-book-form">
        <div class="field-group">
          <label class="field-label">Book Title *</label>
          <input class="field-input" id="inputTitle" type="text" placeholder="e.g. The Name of the Wind" />
        </div>

        <div class="field-group">
          <label class="field-label">Author</label>
          <input class="field-input" id="inputAuthor" type="text" placeholder="e.g. Patrick Rothfuss" />
        </div>

        <div class="field-row">
          <div class="field-group">
            <label class="field-label">Genre</label>
            <select class="field-select" id="inputGenre">
              <option value="">— select —</option>
              <option>Fantasy</option>
              <option>Sci-Fi</option>
              <option>Mystery</option>
              <option>Romance</option>
              <option>Thriller</option>
              <option>Horror</option>
              <option>Non-Fiction</option>
              <option>Biography</option>
              <option>History</option>
              <option>Philosophy</option>
              <option>Self-Help</option>
              <option>Poetry</option>
              <option>Classic</option>
              <option>Other</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Year</label>
            <input class="field-input" id="inputYear" type="number" placeholder="e.g. 2007" min="1000" max="2099" />
          </div>
        </div>

        <div class="field-group">
          <label class="field-label">Status</label>
          <div class="status-badges" id="statusBadges">
            <div class="status-badge ${selectedStatus === 'reading' ? 'active-reading' : ''}" data-status="reading">Reading</div>
            <div class="status-badge ${selectedStatus === 'completed' ? 'active-completed' : ''}" data-status="completed">Done</div>
            <div class="status-badge ${selectedStatus === 'want' ? 'active-want' : ''}" data-status="want">Want</div>
          </div>
        </div>

        <div class="field-group">
          <label class="field-label">Rating</label>
          <div class="star-rating" id="starRating">
            ${[1,2,3,4,5].map(n => `<span class="star ${n <= selectedRating ? 'active' : ''}" data-star="${n}">★</span>`).join('')}
          </div>
        </div>

        <div class="field-group">
          <label class="field-label">Notes</label>
          <textarea class="field-textarea" id="inputNotes" rows="2" placeholder="Thoughts, quotes, reminders..."></textarea>
        </div>

        <button class="btn-add" id="btnAdd">+ Add to Collection</button>
        <div id="addError" style="display:none" class="error-box"></div>
      </div>
    `;

    // Status badge toggle
    container.querySelectorAll('.status-badge').forEach(badge => {
      badge.addEventListener('click', () => {
        selectedStatus = badge.dataset.status;
        container.querySelectorAll('.status-badge').forEach(b => {
          b.className = 'status-badge';
        });
        badge.classList.add(`active-${selectedStatus}`);
      });
    });

    // Star rating
    const stars = container.querySelectorAll('.star');
    stars.forEach(star => {
      star.addEventListener('mouseenter', () => {
        const n = +star.dataset.star;
        stars.forEach(s => s.classList.toggle('active', +s.dataset.star <= n));
      });
      star.addEventListener('mouseleave', () => {
        stars.forEach(s => s.classList.toggle('active', +s.dataset.star <= selectedRating));
      });
      star.addEventListener('click', () => {
        selectedRating = +star.dataset.star;
        stars.forEach(s => s.classList.toggle('active', +s.dataset.star <= selectedRating));
      });
    });

    // Add button
    container.querySelector('#btnAdd').addEventListener('click', () => {
      const title = container.querySelector('#inputTitle').value.trim();
      const errBox = container.querySelector('#addError');

      if (!title) {
        errBox.textContent = 'Title is required.';
        errBox.style.display = 'block';
        container.querySelector('#inputTitle').focus();
        return;
      }
      errBox.style.display = 'none';

      const book = {
        id: Date.now().toString(),
        title,
        author: container.querySelector('#inputAuthor').value.trim() || 'Unknown Author',
        genre: container.querySelector('#inputGenre').value || 'Other',
        year:  container.querySelector('#inputYear').value || '',
        status: selectedStatus,
        rating: selectedRating,
        notes: container.querySelector('#inputNotes').value.trim(),
        addedAt: new Date().toISOString(),
      };

      onAdd(book);

      // Reset form
      container.querySelector('#inputTitle').value = '';
      container.querySelector('#inputAuthor').value = '';
      container.querySelector('#inputGenre').value = '';
      container.querySelector('#inputYear').value = '';
      container.querySelector('#inputNotes').value = '';
      selectedRating = 0;
      selectedStatus = 'want';
      stars.forEach(s => s.classList.remove('active'));
      container.querySelectorAll('.status-badge').forEach(b => b.className = 'status-badge');
      container.querySelector('[data-status="want"]').classList.add('active-want');
    });
  }

  return { render };
})();


/* =============================================
   COMPONENT 2: BOOK LIST
   Renders, filters, and manages the book list
============================================= */
const BookListComponent = (() => {
  let currentFilter = 'all';
  let searchQuery = '';

  function render(container, books, onDelete) {
    const filtered = books.filter(b => {
      const matchFilter = currentFilter === 'all' || b.status === currentFilter;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <div class="search-bar-wrap" style="width:100%">
            <span class="search-icon">⌕</span>
            <input type="text" placeholder="Search title, author, genre..." id="searchInput" value="${searchQuery}" />
          </div>
        </div>
        <div class="list-controls">
          ${['all','reading','completed','want'].map(f => `
            <button class="filter-btn ${currentFilter === f ? 'active' : ''}" data-filter="${f}">
              ${f === 'all' ? `All (${books.length})` : f === 'reading' ? `Reading (${books.filter(b=>b.status==='reading').length})` : f === 'completed' ? `Done (${books.filter(b=>b.status==='completed').length})` : `Want (${books.filter(b=>b.status==='want').length})`}
            </button>
          `).join('')}
        </div>
        <div class="book-list" id="bookListInner">
          ${filtered.length === 0
            ? `<div class="empty-state">
                <span class="empty-icon">📚</span>
                <p>${books.length === 0 ? 'Your shelves await.<br>Add your first book.' : 'No books match your filter.'}</p>
               </div>`
            : filtered.map(b => renderBookCard(b)).join('')
          }
        </div>
      </div>
    `;

    // Search
    container.querySelector('#searchInput').addEventListener('input', e => {
      searchQuery = e.target.value;
      render(container, books, onDelete);
    });

    // Filters
    container.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        render(container, books, onDelete);
      });
    });

    // Delete buttons
    container.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => onDelete(btn.dataset.id));
    });
  }

  function renderBookCard(book) {
    const stars = [1,2,3,4,5].map(n =>
      `<span class="${n <= book.rating ? '' : 'empty'}">★</span>`
    ).join('');

    const statusLabel = book.status === 'reading' ? 'Currently Reading' : book.status === 'completed' ? 'Completed' : 'Want to Read';
    const initials = book.title.slice(0, 3).toUpperCase();

    return `
      <div class="book-card status-${book.status}" data-id="${book.id}">
        <div class="book-card-spine">${initials}</div>
        <div class="book-card-body">
          <div class="book-card-title" title="${book.title}">${book.title}</div>
          <div class="book-card-author">${book.author}${book.year ? ` · ${book.year}` : ''}</div>
          <div class="book-card-meta">
            <span class="book-card-genre">${book.genre}</span>
            ${book.rating > 0 ? `<div class="book-card-stars">${stars}</div>` : ''}
            <span class="book-card-status ${book.status}">${statusLabel}</span>
          </div>
        </div>
        <div class="book-card-actions">
          <button class="btn-icon btn-delete" data-id="${book.id}" title="Remove">✕</button>
        </div>
      </div>
    `;
  }

  return { render };
})();


/* =============================================
   COMPONENT 3: GEMINI AI
============================================= */
const GeminiComponent = (() => {
  // Point to your running proxy server
  const PROXY_URL = 'http://localhost:3000/api/gemini';
  let isLoading = false;

  function render(container, books) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.25rem;">

        <div class="ai-header">
          <div class="ai-orb" id="aiOrb"></div>
          <div class="ai-header-text">
            <h3>Gemini Oracle</h3>
            <p>AI-powered book recommendations</p>
          </div>
        </div>

        <!-- Proxy status notice -->
        <div class="ai-proxy-notice">
          <span class="ai-proxy-dot"></span>
          <span>Connected via local proxy · gemini-3-flash-preview</span>
        </div>

        <!-- Context: books in list -->
        <div class="ai-context-display">
          <p>SENDING CONTEXT · ${books.length} book${books.length !== 1 ? 's' : ''} from your list</p>
          <div class="ai-book-chips">
            ${books.length === 0
              ? '<span class="ai-chip-empty">No books yet — add some first</span>'
              : books.slice(0, 8).map(b => `<span class="ai-chip">${b.title}</span>`).join('') +
                (books.length > 8 ? `<span class="ai-chip">+${books.length - 8} more</span>` : '')
            }
          </div>
        </div>

        <!-- Custom Prompt -->
        <div class="ai-custom-prompt field-group">
          <label class="field-label">Ask the Oracle</label>
          <textarea id="aiPromptInput" placeholder="e.g. Recommend 3 books similar to my completed reads... or What should I read next based on my genres?" rows="3"></textarea>
        </div>

        <!-- Action Button -->
        <button class="btn-ask-ai" id="btnAskAI" ${isLoading ? 'disabled' : ''}>
          <span id="btnAskLabel">${isLoading ? 'Consulting Oracle...' : '✦ Ask Gemini'}</span>
        </button>

        <!-- Response Area -->
        <div id="aiResponseArea"></div>

      </div>
    `;

    // Ask Gemini via proxy
    container.querySelector('#btnAskAI').addEventListener('click', () => {
      askGemini(container, books);
    });
  }

  async function askGemini(container, books) {
    if (isLoading) return;

    const customPrompt = container.querySelector('#aiPromptInput').value.trim();

    // Build context from books
    const bookContext = books.length > 0
      ? `My current book list:\n${books.map(b =>
          `- "${b.title}" by ${b.author} [${b.genre}] — Status: ${b.status}${b.rating > 0 ? `, Rating: ${b.rating}/5` : ''}`
        ).join('\n')}`
      : 'I have not added any books to my list yet.';

    const finalPrompt = `You are a knowledgeable literary assistant. Here is context about my reading list:\n\n${bookContext}\n\n${customPrompt || 'Based on my reading list, recommend 3 books I might enjoy. Be specific and explain why each fits my taste , make sure the answer is an unordered list form with in bracket the reasoning behind recomendation.'}`;

    isLoading = true;
    setLoading(container, true);

    try {
      const response = await fetch(PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt, temperature: 0.8, maxTokens: 1024 }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || `Proxy error ${response.status}`);
      }

      if (!data.text) throw new Error('Empty response from proxy.');

      showResponse(container, data.text);
    } catch (err) {
      showError(container, err.message || 'Could not reach proxy. Is the server running?');
    } finally {
      isLoading = false;
      setLoading(container, false);
    }
  }

  function setLoading(container, loading) {
    const btn = container.querySelector('#btnAskAI');
    const label = container.querySelector('#btnAskLabel');
    const orb = container.querySelector('#aiOrb');
    if (!btn) return;
    btn.disabled = loading;
    label.textContent = loading ? 'Consulting Oracle...' : '✦ Ask Gemini';
    if (orb) orb.classList.toggle('pulsing', loading);

    if (loading) {
      container.querySelector('#aiResponseArea').innerHTML = `
        <div class="ai-loading">
          <div class="ai-loading-dots"><span></span><span></span><span></span></div>
          <span class="ai-loading-text">Gemini is thinking...</span>
        </div>
      `;
    }
  }

  function showResponse(container, text) {
    const area = container.querySelector('#aiResponseArea');
    if (!area) return;
    area.innerHTML = `
      <div class="ai-response">
        <div class="ai-response-label">✦ Oracle Speaks</div>
        <div class="ai-response-text" id="aiTypedText"></div>
      </div>
    `;
    // Typewriter effect
    const el = area.querySelector('#aiTypedText');
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    el.appendChild(cursor);

    let i = 0;
    const speed = 12;
    function type() {
      if (i < text.length) {
        cursor.before(document.createTextNode(text[i]));
        i++;
        setTimeout(type, speed);
      } else {
        cursor.remove();
      }
    }
    type();
  }

  function showError(container, msg) {
    const area = container.querySelector('#aiResponseArea');
    if (!area) return;
    area.innerHTML = `<div class="error-box">⚠ ${msg}</div>`;
  }

  return { render };
})();
