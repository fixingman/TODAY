---
bump: none
title: The style comparison no longer reports two screens that did not change
---

`css-compare` waited for a Connections button that Explore does not draw when nothing is connected, and
added its Memory sample rows before Memory's last redraw could wipe them. It now accepts Explore opening on
Connections by itself and waits for Memory to settle. `--only view,view` repeats single views.

`ci-plan-test` read only tracked files, so 144 new pictures without a classification passed every local run
and failed after the commit. It now reads new files too, and season pictures belong to the `seasons` group.
