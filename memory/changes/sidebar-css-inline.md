---
bump: none
title: The panel-switch animation is inline, one less request before the first frame
---
`assets/sidebar.css` held only the panel-switch fade (`exViewIn`, `.ex-view-in` and its
reduced-motion rule) but was a stylesheet linked in the head, which holds the first frame
until it downloads. The three rules now open the first inline `<style>`, where the link
stood, so their cascade position is unchanged. The file, its precache entry and its CI
classification are removed.

No visible change: css-compare 41 views identical vs dev; in the browser the fade still
runs (`exViewIn`, one animation) and is off under reduced motion; the page no longer
requests the file.
