/* ============================================
   FOLIO — APP.JS
   State management & component orchestration
   This is the entry point that wires everything
============================================ */

"use strict";

/* =============================================
   STATE
============================================= */
const State = (() => {
  const STORAGE_KEY = 'folio_books';

  let books = [];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      books = raw ? JSON.parse(raw) : [];
    } catch {
      books = [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }

  function getBooks() { return [...books]; }

  function addBook(book) {
    books.unshift(book); // newest first
    save();
  }

  function deleteBook(id) {
    books = books.filter(b => b.id !== id);
    save();
  }

  return { load, getBooks, addBook, deleteBook };
})();


/* =============================================
   APP CONTROLLER
   Mounts components and wires up state
============================================= */
const App = (() => {
  function updateHeader() {
    const books = State.getBooks();
    document.getElementById('totalBooks').textContent = books.length;
    document.getElementById('totalRead').textContent = books.filter(b => b.status === 'completed').length;
  }

  function renderAll() {
    const books = State.getBooks();

    // Mount AddBook component
    AddBookComponent.render(
      document.getElementById('addBookComponent'),
      (book) => {
        State.addBook(book);
        renderAll();
      }
    );

    // Mount BookList component
    BookListComponent.render(
      document.getElementById('bookListComponent'),
      books,
      (id) => {
        State.deleteBook(id);
        renderAll();
      }
    );

    // Mount Gemini component (always re-render to reflect new books in context)
    const geminiEl = document.getElementById('geminiComponent');
    if (geminiEl) {
      GeminiComponent.render(geminiEl, books);
    }

    updateHeader();
  }

  function init() {
    State.load();
    renderAll();
  }

  return { init };
})();


/* =============================================
   BOOT
============================================= */
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
