---
bump: minor
title: ChatGPT can read the open list and add tasks through Dropbox, off by default
about: You can let ChatGPT read your open tasks and habits through Dropbox and add tasks. It is off until you turn it on in Connections.
---
First step of the assistant over Dropbox (Backlog 16). `assets/assistant-inbox.js` writes `today-list.txt` in TODAY's own Dropbox folder and turns each one-line `add:` note in `Inbox/` into a task, once across devices, with the muted star and Undo. Unclear notes are set aside; nothing is deleted or edited from a note. Loaded only while the switch is on, so startup is unchanged. The switch syncs; turning it off or Forget removes the list, also when another device wrote it. Contract: `architecture/Sync.md` § Assistant folder.

**Checks:** new `assistant-inbox-test` (two devices sharing one pretend Dropbox: off by default, list content, one task per note, undo on both, unclear and failed notes, daily limit, switch and Forget, 320–1200 px).
