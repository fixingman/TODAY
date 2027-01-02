// Canonical full inventory and reviewed CI dependency policy. Unknown paths fail broad.
export const SUITE = [
  "ci-invariants",
  "design-lint",
  "token-parity-test",
  "timezone-test",
  "component-contract-test",
  "smoke-test",
  "accessibility-test",
  "visual-test",
  "splash-test",
  "seasons-test",
  "platform-test",
  "netlify-security-test",
  "sidebar-test",
  "service-worker-test",
  "connections-test",
  "trello-test",
  "gmail-test",
  "gmail-feedback-test",
  "ready-card-test",
  "pool-wording-test",
  "calendar-test",
  "calendar-nudge-policy-unit-test",
  "task-enrich-test",
  "dropbox-test",
  "assistant-inbox-test",
  "sync-merge-unit-test",
  "dreambank-unit-test",
  "dream-prompt-trial-test",
  "dream-extraction-trial-test",
  "dream-dropbox-fixture-check-test",
  "meeting-extract-unit-test",
  "error-monitor-unit-test",
  "console-probe-test",
  "ci-plan-test",
  "release-evidence-test",
  "release-publish-test",
  "release-cut-test",
  "dead-code-test",
  "design-lint-css-test",
  "styles-loader-test",
  "browser-fixture-test",
  "ci-tooling-test",
  "performance-harness-test",
  "sound-test",
  "startup-test",
  "zones-test",
  "task-actions-test",
  "task-bounce-test",
  "assistant-test",
  "ai-assist-unit-test",
  "writing-evaluator-test",
  "feedback-policy-unit-test",
  "reflection-episode-test",
  "suggestion-policy-unit-test",
  "suggestion-outcomes-test",
  "nudge-test",
  "nudge-feedback-test",
  "nudge-delivery-test",
  "habits-test",
  "triage-test",
  "meeting-test",
  "voice-capture-test",
  "memory-panel-test",
  "exploration-test",
  "observation-pool-test",
  "mailto-test",
  "about-test",
  "reflections-test",
  "reflection-feedback-test",
  "day-lifecycle-test",
  "drag-test",
  "focus-test",
  "focus-session-unit-test",
  "insights-test",
  "noticed-model-unit-test",
  "habit-task-policy-unit-test",
  "habit-tasks-test",
  "morning-snapshot-unit-test",
  "morning-subjects-unit-test"
];
export const EXCLUDED = {
  "task-enrich-live-test": "Explicit opt-in deployed probe; real provider calls, never automatic CI.",
  "ai-test": "Requires an approved provider key and live calls.",
  "dream-live-test": "Requires approved keys, live calls and macOS speech.",
  "dream-dropbox-fixture-test": "Explicit opt-in live Dropbox fixture; creates and removes a test folder, never automatic CI.",
  "performance-test": "Separate unchanged five-run release/nightly gate."
};
export const NON_TEST_SUITE = new Set(['design-lint','ci-invariants']);
export const GROUPS = {
  "contracts": {
    "files": [],
    "suites": [
      "ci-invariants",
      "design-lint",
      "token-parity-test",
      "component-contract-test",
      "smoke-test"
    ]
  },
  "accessibility": {
    "files": [
      "assets/accessibility.js"
    ],
    "suites": [
      "accessibility-test",
      "visual-test"
    ],
    "full": true
  },
  "startup": {
    "files": [
      "assets/sound.js",
      "assets/splash.js",
      "assets/idle.js",
      "assets/celebration.js"
    ],
    "suites": [
      "sound-test",
      "startup-test",
      "splash-test"
    ],
    "full": true,
    "performance": true
  },
  "seasons": {
    "files": [
      "assets/seasons.js",
      "assets/season-data.js",
      "assets/seasons.css"
    ],
    "suites": [
      "seasons-test"
    ],
    "dependents": [
      "startup",
      "about",
      "poems"
    ]
  },
  "platform": {
    "files": [
      "assets/platform.js",
      "manifest.json"
    ],
    "suites": [
      "platform-test",
      "service-worker-test"
    ],
    "full": true,
    "performance": true
  },
  "foundation": {
    "files": [
      "index.html",
      "sw.js",
      "assets/feedback-policy.js",
      "assets/runtime.js",
      "netlify/prepare-security-headers.mjs",
      "assets/sidebar.js",
      "assets/util.js"
    ],
    "suites": ["sidebar-test", "netlify-security-test"],
    "full": true,
    "performance": true
  },
  "clock": {
    "files": [
      "assets/day-lifecycle.js"
    ],
    "suites": [
      "timezone-test",
      "day-lifecycle-test"
    ],
    "full": true
  },
  "connections": {
    "files": [
      "assets/connections.js",
      "assets/connections.css",
      "netlify/functions/dropbox-token.js",
      "netlify/functions/dropbox-refresh.js",
      "netlify/functions/gmail-token.js",
      "netlify/functions/calendar-token.js"
    ],
    "suites": [
      "connections-test"
    ],
    "full": true
  },
  "sync": {
    "files": [
      "assets/dropbox.js",
      "assets/assistant-inbox.js",
      "assets/sync-merge.js"
    ],
    "suites": [
      "dropbox-test",
      "assistant-inbox-test",
      "sync-merge-unit-test"
    ],
    "full": true
  },
  "tasks": {
    "files": [
      "assets/task-actions.js",
      "assets/zones.js",
      "assets/drag.js",
      "assets/triage.js", "assets/triage.css"
    ],
    "suites": [
      "task-actions-test",
      "zones-test",
      "drag-test",
      "triage-test"
    ],
    "full": true
  },
  "assistant": {
    "files": [
      "assets/assistant.js",
      "assets/suggestion-policy.js"
    ],
    "suites": [
      "assistant-test",
      "suggestion-policy-unit-test",
      "suggestion-outcomes-test"
    ],
    "dependents": [
      "tasks",
      "sync",
      "focus",
      "memory",
      "connections"
    ]
  },
  "focus": {
    "files": [
      "assets/focus.js",
      "assets/focus-session.js"
    ],
    "suites": [
      "focus-test",
      "focus-session-unit-test"
    ],
    "dependents": [
      "gmail",
      "enrichment",
      "trello",
      "habits",
      "memory",
      "tasks"
    ]
  },
  "nudge": {
    "files": [
      "assets/nudge.js",
      "assets/nudge-evidence.js",
      "assets/nudge-voices.js",
      "assets/morning-subjects.js",
      "assets/morning-snapshot.js",
      "scripts/fixtures/nudge-evidence-checks.mjs"
    ],
    "suites": [
      "nudge-test",
      "nudge-feedback-test",
      "nudge-delivery-test",
      "morning-snapshot-unit-test",
      "morning-subjects-unit-test"
    ],
    "dependents": [
      "about", "memory", "calendar", "exploration"
    ]
  },
  "calendar": {
    "files": [
      "assets/calendar.js",
      "assets/calendar-nudge.js",
      "assets/calendar-nudge-policy.js"
    ],
    "suites": [
      "calendar-test",
      "calendar-nudge-policy-unit-test"
    ],
    "dependents": [
      "nudge",
      "connections",
      "habit-tasks"
    ]
  },
  "trello": {
    "files": [
      "assets/trello.js"
    ],
    "suites": [
      "trello-test"
    ],
    "dependents": [
      "focus",
      "enrichment",
      "tasks",
      "memory",
      "sync"
    ]
  },
  "gmail": {
    "files": [
      "assets/gmail.js",
      "assets/gmail-feedback.js"
    ],
    "suites": [
      "gmail-test",
      "gmail-feedback-test",
      "mailto-test"
    ],
    "dependents": [
      "enrichment",
      "focus",
      "connections",
      "assistant"
    ]
  },
  "enrichment": {
    "files": [
      "assets/task-enrich.js",
      "assets/enrichment-feedback.js",
      "assets/task-note.js",
      "netlify/functions/task-enrich.js"
    ],
    "suites": [
      "task-enrich-test",
      "ready-card-test"
    ],
    "dependents": [
      "focus",
      "connections"
    ]
  },
  "exploration": {
    "files": ["assets/exploration.js", "assets/exploration-core.js", "assets/exploration-entry.js", "assets/exploration-files.js", "assets/exploration-context.js", "assets/exploration.css"],
    "suites": ["exploration-test"],
    "dependents": ["memory", "connections", "sync", "tasks", "focus"]
  },
  "memory": {
    "files": [
      "assets/memory-panel.js", "assets/memory-view.js", "assets/memory-view.css"
    ],
    "suites": [
      "memory-panel-test"
    ],
    "dependents": [
      "about", "reflections", "gmail", "enrichment", "dreams", "insights", "sync", "exploration"
    ]
  },
  "reflections": {
    "files": [
      "assets/reflections.js",
      "assets/reflection-wording.js",
            "assets/week-reflection-policy.js"
    ],
    "suites": [
      "reflections-test",
      "reflection-feedback-test",
      "observation-pool-test",
      "feedback-policy-unit-test"
    ],
    "dependents": [
      "nudge",
      "about",
      "memory",
      "sync"
    ]
  },
  "insights": {
    "files": [
      "assets/insights.js",
      "assets/noticed-model.js"
    ],
    "suites": [
      "insights-test",
      "noticed-model-unit-test"
    ],
    "dependents": [
      "seasons",
      "nudge",
      "reflections",
      "memory",
      "about"
    ]
  },
  "dreams": {
    "files": [
      "assets/dreambank.js",
      "assets/dream-detail-view.js",
      "scripts/dream-prompt-trial.mjs",
      "scripts/dream-reading-challenge.mjs",
      "scripts/dream-final-cases.mjs",
      "scripts/dream-source-led-cases.mjs",
      "scripts/dream-prompts/source-led-reading-2027.txt",
      "scripts/dream-prompts/reading-final-2027.txt",
      "scripts/dream-prompts/reading-grounded-2027.txt",
      "scripts/dream-prompts/research-background-2027.txt",
      "scripts/dream-extraction-trial.mjs",
      "scripts/dream-extraction-fresh.mjs",
      "scripts/dream-prompts/source-phrases-2026-12.txt",
      "scripts/dream-prompts/reading-grounded-2026-12.txt",
      "scripts/dream-extraction-trial-test.mjs",
      "scripts/fixtures/dream-extraction-baseline.txt",
      "scripts/dream-prompt-trial-test.mjs",
      "scripts/dream-eval-holdout.mjs",
      "scripts/dream-prompts/experimental-2026-12.txt",
      "scripts/dream-dropbox-fixture-test.mjs",
      "scripts/dream-dropbox-fixture-check-test.mjs"
    ],
    "suites": [
      "dreambank-unit-test",
      "dream-prompt-trial-test",
      "dream-extraction-trial-test",
      "dream-dropbox-fixture-check-test"
    ],
    "dependents": [
      "meeting",
      "sync",
      "memory"
    ]
  },
  "meeting": {
    "files": [
      "assets/meeting.js",
      "assets/meeting-review.js",
      "assets/capture.css",
      "netlify/functions/meeting-extract.js"
    ],
    "suites": [
      "meeting-test",
      "meeting-extract-unit-test",
      "styles-loader-test"
    ],
    "dependents": [
      "voice",
      "dreams",
      "tasks",
      "connections"
    ]
  },
  "voice": {
    "files": [
      "assets/voice-capture.js",
      "netlify/functions/transcribe.js"
    ],
    "suites": [
      "voice-capture-test"
    ],
    "dependents": [
      "meeting"
    ]
  },
  "about": {
    "files": [
      "assets/about.js",
      "assets/about-panel.js",
      "assets/pool-wording.js"
    ],
    "suites": [
      "about-test",
      "pool-wording-test"
    ],
    "full": true
  },
  "habits": {
    "files": [
      "assets/habits.js", "assets/habits.css"
    ],
    "suites": [
      "habits-test"
    ],
    "dependents": [
      "focus",
      "memory",
      "tasks", "clock",
      "habit-tasks"
    ]
  },
  "bounce": {
    "files": [
      "assets/task-bounce.js"
    ],
    "suites": [
      "task-bounce-test"
    ],
    "dependents": [
      "assistant",
      "tasks",
      "sync"
    ]
  },
  "poems": {
    "performance": true,
    "files": [
      "assets/poems.js",
      "docs/poem-sources.json",
      "assets/poem-utils.js",
      "poem.html",
      "netlify/edge-functions/poem.js"
    ],
    "suites": [],
    "dependents": [
      "startup",
      "seasons"
    ]
  },
  "errors": {
    "files": [
      "assets/error-monitor.js"
    ],
    "suites": [
      "error-monitor-unit-test"
    ],
    "full": true
  },
  "ai-proxy": {
    "files": [
      "netlify/functions/ai-assist.js"
    ],
    "suites": [
      "ai-assist-unit-test"
    ],
    "dependents": [
      "assistant",
      "focus",
      "nudge",
      "reflections",
      "meeting",
      "dreams",
      "about"
    ]
  },
  "habit-tasks": {
    "files": ["assets/habit-task-policy.js", "assets/habit-tasks.js", "assets/habit-task-editor.js"],
    "suites": ["habit-task-policy-unit-test", "habit-tasks-test"],
    "dependents": ["habits", "tasks", "sync"]
  },
  "tooling": {
    "files": [],
    "suites": [
      "ci-plan-test",
      "release-evidence-test",
      "release-publish-test",
      "release-cut-test",
      "dead-code-test",
      "design-lint-css-test",
      "browser-fixture-test",
      "ci-tooling-test",
      "console-probe-test",
      "performance-harness-test",
      "writing-evaluator-test",
      "reflection-episode-test"
    ],
    "full": true
  }
};
export const DOC_BASE = ['ci-invariants','ci-plan-test'];
export const BASE = ['ci-invariants','design-lint','token-parity-test','component-contract-test','smoke-test','ci-plan-test','ci-tooling-test','browser-fixture-test'];
