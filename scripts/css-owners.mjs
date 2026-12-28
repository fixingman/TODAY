// Which stylesheet owns which screen's selectors (CSS architecture T5), shared by
// design-lint (a rule using an owned token elsewhere fails) and ci-plan (a style
// change runs the suites of the screens that show that markup, not every suite).
// When a screen moves to its own file, add its entry here in the same change.
// 'index.html#name' owns rules that stay inline because they are on the first screen:
// a separate file would add a startup request or a flash of unstyled content.
export const OWNERS = {
  'assets/capture.css': {
    own: [/^#voicePill$/, /^\.voice-pill/, /^#voiceCapturePill$/, /^\.vc-/, /^#meetingOverlay$/, /^#meetingItems$/, /^\.meeting-/],
    except: [/^\.meeting-pill-/, /^\.meeting-name-prompt/],
  },
  'assets/exploration.css': {
    own: [/^\.ex-/],
    except: [/^\.ex-(sheet|scrim|hide|open|closing|task-active|view)\b/],
  },
  'assets/memory-view.css': {
    own: [/^#memory(Content|Kept|Coverage|Footer)$/, /^\.memory-/, /^\.reflection-(reading|feedback-manage|wording|reaction)$/, /^\.dream-recurrence/],
    // Rows and actions Explore shares stay inline under "Shared components".
    except: [/^\.memory-(type-name|item|item-text|item-btn)$/],
  },
  'assets/triage.css': {
    own: [/^#triage(Overlay|Title|List|Complete|Summary|Reflection|UndoBtn|Countdown)$/, /^\.triage-/,
      /^\.reflection-(intro|consent|question|feeling|confirmed|choice)/],
    // The bar, its buttons and the reason rows the task list reuses stay inline.
    except: [/^\.triage-(btn|msg|reason-row|reason-btn)$/],
  },
  'assets/connections.css': {
    own: [/^\.offline-banner/, /^\.connections?-/, /^#(pwaInstallSection|aiConfigSection|meetingNameInput)$/,
      /^\.conn-(check|default)$/, /^\.btn-forget$/, /^\.name-(card|chip)/],
    // Explore restyles the panel it mounts in its own sheet (scoped under .ex-content).
    guests: ['assets/exploration.css'],
  },
  'assets/habits.css': {
    own: [/^\.ht-/, /^\.habit/, /^#habit/],
    // Explore and focus mode mention a habit while Habits is closed; their rules stay inline.
    guests: ['assets/exploration.css'],
  },
  'assets/seasons.css': {
    own: [/^\.season-/, /^\.week-season$/],
  },
  'index.html#nudge': {
    own: [/^\.(morning|update)-nudge/, /^\.nudge-/, /^\._nudge-/, /^\.pool-wording-/, /^#dayNudge/, /^#todayNudgeBlock$/],
    // Connections' voice picker and Compare voices.
    except: [/^\.nudge-(voice|compare)-/],
    // Reflections in Memory reuse the vote row.
    guests: ['assets/memory-view.css'],
  },
};

// Groups (ci-policy GROUPS) whose screens show each file's markup. A change to the
// file, or to an index.html rule or element owned by it, runs these groups' suites.
export const STYLE_SCOPES = {
  'assets/capture.css': ['meeting', 'voice', 'dreams'],
  'assets/exploration.css': ['exploration'],
  'assets/memory-view.css': ['memory', 'reflections', 'dreams'],
  'assets/triage.css': ['tasks', 'reflections'],
  'assets/connections.css': ['connections', 'exploration'],
  'assets/habits.css': ['habits', 'habit-tasks', 'focus'],
  'assets/seasons.css': ['seasons', 'startup', 'about'],
  // The card, its vote row reused by About, Memory and the new-version card, and the focus dimming.
  'index.html#nudge': ['nudge', 'about', 'memory', 'reflections', 'insights', 'exploration', 'calendar', 'platform', 'accessibility', 'focus', 'seasons'],
};
// Checks every style change runs: lint and its CSS test, contrast, the loader, precache.
export const STYLE_SUITES = ['design-lint-css-test', 'styles-loader-test', 'accessibility-test', 'service-worker-test'];
// index.html elements whose markup belongs to one screen's file.
export const MARKUP_SCOPES = {
  configPanel: 'assets/connections.css', habitsPanel: 'assets/habits.css', memoryPanel: 'assets/memory-view.css',
  triageOverlay: 'assets/triage.css', meetingOverlay: 'assets/capture.css', voicePill: 'assets/capture.css',
  voiceCapturePill: 'assets/capture.css',
};
export function ownerOf(token) {
  return Object.entries(OWNERS).find(([, o]) => o.own.some(r => r.test(token)) && !(o.except || []).some(r => r.test(token)))?.[0];
}
