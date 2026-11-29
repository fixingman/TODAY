---
bump: patch
title: Tapping a HOW DAYS FELT vote twice keeps it (BUG-{reflection-vote-toggle})
about: Tapping landed or not really a second time on a HOW DAYS FELT insight now keeps your vote instead of quietly clearing it. Use undo or clear vote to remove one.
---
See BUG-{reflection-vote-toggle}. `feedbackVote()` no longer toggles; undo and clear vote pass an explicit null.
