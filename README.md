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
- Offline Mochi tutor with guided conversations, basic grammar corrections, common word translations and mini quizzes

## Run locally
Open `index.html` for the static learning experience. Vocabulary lookup uses public dictionary services and requires an internet connection.

## Mochi Tutor status
The current Mochi tutor works offline using built-in conversation patterns, selected grammar corrections, a small common-word translation list and mini quizzes. It does not call an AI model and its answers are limited. No API key, account registration or payment is needed for these offline features. A live AI tutor can be added later through an adult-managed provider account and a private server-side API key.

## Privacy and limitations
Vocabulary, profile settings and learning progress are currently stored in the user's browser, not synced between devices. The offline Mochi tutor works without an API key; its responses are rule-based and limited. Public dictionary and translation services may be unavailable or rate-limited. Never put secret keys in `index.html` or any public repository file.
