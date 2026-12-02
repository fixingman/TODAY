---
bug: Morning nudge voice row looks broken on desktop and phone
status: ⏳ Verify
summary: The voice dropdown had its own style and layout; on phones the row showed a large empty gap.
---
On phones the row's title block, sized for the side-by-side layout, became a fixed height when the row stacked (row 194px tall, blank space above the dropdown). On desktop the dropdown was bigger, brighter and placed differently from the key input and buttons beside it.

Fixed: the dropdown sits in the row's actions like every other control and shares the AI key input's shape and tokens; the hint wraps under the title instead of running off the card; spacing above the row restored; Explore's larger controls apply to it too.

Also on phones: the AI key fields and the dropdown were 10–11px, under the 16px that stops iOS zooming the page on focus (the shared all-inputs rule lost to a more specific row rule). Both are now 16px.

css-compare: only the six Connections views change. connections-test (no blank space in rows at 320–1440px) passes.
