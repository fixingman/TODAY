---
bug: Morning nudge voice row looks broken on desktop and phone
status: ⏳ Verify
summary: The new voice dropdown used its own control style and layout. On phones its title block sized for the side-by-side layout became a fixed height, leaving a large empty gap (row 194px tall). On desktop the dropdown was bigger, brighter and differently placed than the key input and buttons beside it. Fixed: the dropdown sits in the row's actions like every other control and shares the AI key input's shape and tokens; the hint wraps under the title instead of running off the card; spacing above the row restored. Also fixed on phones: the AI key fields and the dropdown were 10–11px, under the 16px that stops iOS zooming the page on focus (the shared all-inputs rule lost to a more specific row rule); both are now 16px.
---
