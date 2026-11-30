---
bump: patch
title: Remove CSS for 13 classes nothing uses
about: Internal cleanup: removed styles no screen uses anymore.
---
Can (2026-11-30). A scan of 508 CSS classes found 16 never referenced outside their own rules; `source-dropbox/-trello/-sync` are built dynamically (`error-monitor.js`) and stay. Removed rules for `config-grid`, `config-field`, `config-input`, `config-hint`, `config-actions`, `config-title-row`, `ai-nl-input`, `memory-type-desc`, `memory-block-action`, `app-date` (index.html) and `ex-today`, `ex-secondary`, `ex-thinking-dots` (exploration.css); shared selector lists keep their other members. Verified: 12 views (main, Connections, Memory, Habits, Explore, About at 1200px and 375px) are pixel-identical before/after, and every visible element's computed style is unchanged.
