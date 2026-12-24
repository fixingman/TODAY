---
bump: none
title: A nudge style change runs the nudge's suites, not all of them
---
Nudge styles in `index.html` had no owner in `scripts/css-owners.mjs`, so changing one line selected all 73 suites. They now have one (`index.html#nudge`): the card, its vote row, the reasons and the wording panel. The rules stay inline because the nudge is on the first screen; a separate file would add a startup request or show the card unstyled. Replaying the BUG-203 style fix selects 33 suites instead of 73. Rules shared with other screens (the focus rule that also names the triage bar, the block shared with the season) still run everything.

Design lint accepts an owner whose rules stay inline and fails when a nudge rule appears in another screen's file.

**Checks:** `ci-plan-test` scans the suites for nudge markup and requires every one it finds to be selected; `design-lint-css-test` covers the misplaced rule.
