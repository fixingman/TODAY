---
bug: A tap misses after typing a name in Connections
status: ✅ Verified
summary: A tap could miss after typing a name in Connections
---
**Symptom:** After typing a name in Connections, tapping something else added the name but moved focus back into the field. The page could scroll under the tap, so the tap did nothing.

**Cause:** `addMeetingName` refocused the field after every add, including the one made by leaving the field.

**Fix:** Only Enter keeps the cursor in the field; leaving it adds the name and lets focus go. `connections-test` types a name and taps "Explore" straight away, and `meeting-test` checks focus both ways.
