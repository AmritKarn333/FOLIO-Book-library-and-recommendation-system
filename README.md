# FOLIO — Setup Guide

## Files
- `index.html` — Main app (AI Oracle panel is now active)
- `style.css`  — Styles (improved readability)
- `components.js` — UI components (Gemini now uses proxy, no API key in browser)
- `app.js`     — App controller
- `server.js`  — Gemini proxy backend (Node.js, no dependencies)

## Running the backend

```bash
# Set your Gemini API key
export GEMINI_API_KEY=your_key_here

# Start the proxy
node server.js

# → Running at http://localhost:3000
# → POST /api/gemini  (used by the frontend)
# → GET  /health      (sanity check)
```

## How it works

The frontend sends prompts to **your local server**, which forwards them to Gemini and returns the result. Your API key never touches the browser.

```
Browser → POST /api/gemini → server.js → Gemini API
                          ← { text }  ←
```

## Changing the proxy URL

In `components.js`, near the top of `GeminiComponent`:

```js
const PROXY_URL = 'http://localhost:3000/api/gemini';
```

Change this if you deploy the server elsewhere (e.g. `https://yourserver.com/api/gemini`).

## Model

The proxy uses `gemini-2.5-flash-preview-04-17` (the public API name for the flash-preview line). Change `GEMINI_MODEL` in `server.js` if needed.
