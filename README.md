# Wordifox

A mobile-first English-learning space with Mochi, the little cat study buddy.

## Current features
- Responsive learning dashboard and navigation
- Personal vocabulary saved in the current browser
- Dictionary lookup for English definitions, IPA pronunciation and example sentences
- Russian translation lookup when the translation service is available
- Practice activities for grammar, reading, listening and writing
- Profile, CEFR level, daily goal and study checklist
- Mochi expressions and browser speech recognition where supported
- AI Tutor server endpoint scaffold

## Run locally
Open `index.html` for the static learning experience. Vocabulary lookup uses public dictionary services and requires an internet connection.

## Enable the real AI Tutor
The AI endpoint is a Vercel serverless function in `api/chat.js`. GitHub Pages serves static files only, so the AI endpoint will not run on GitHub Pages.

1. Import this repository into Vercel.
2. In Vercel → Project → Settings → Environment Variables, add `OPENAI_API_KEY` (keep the value private).
3. Optionally add `OPENAI_MODEL` (defaults to `gpt-4o-mini`).
4. Deploy the project.

The browser sends chat messages to `/api/chat`; the secret key stays on the server.

## Privacy and limitations
Vocabulary, profile settings and learning progress are currently stored in the user's browser, not synced between devices. The AI Tutor requires a configured server and a valid API key. Public dictionary and translation services may be unavailable or rate-limited. Never put secret keys in `index.html` or any public repository file.
