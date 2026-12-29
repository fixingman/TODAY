// Dev hours for About: agent-active time on TODAY, measured from local session logs.
// Method (the owner, 2026-11-29): timestamps only from Claude Code sessions in TODAY folders
// and Codex sessions whose working directory is TODAY; stretches split at 15 idle
// minutes; parallel sessions counted once. No multiplier. An honest floor: the person's
// own testing and thinking outside a session is not counted.
// release:cut adds the time since `through` in memory/dev-hours.json and updates
// DEV_HOURS in index.html. Logs never leave the machine and are never committed.
import { readdirSync, readFileSync, statSync, existsSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

export const LEDGER = 'memory/dev-hours.json';
export const GAP_MINUTES = 15;
const DEV_HOURS_LINE = /^const DEV_HOURS\s*=\s*'([\d.]+)h';$/m;

// A log is read in pieces: a long session outgrows the largest string Node can hold (512 MB).
export function* lines(path, chunkBytes = 16 * 1024 * 1024) {
  const fd = openSync(path, 'r'), chunk = Buffer.allocUnsafe(chunkBytes);
  try {
    let rest = []; // pieces of a line that runs on into the next chunk
    for (let size; (size = readSync(fd, chunk, 0, chunkBytes, null)) > 0;) {
      let from = 0;
      for (let end; (end = chunk.subarray(0, size).indexOf(10, from)) !== -1; from = end + 1) {
        yield Buffer.concat([...rest, chunk.subarray(from, end)]).toString('utf8');
        rest = [];
      }
      if (from < size) rest.push(Buffer.from(chunk.subarray(from, size)));
    }
    if (rest.length) yield Buffer.concat(rest).toString('utf8');
  } finally { closeSync(fd); }
}

// Logs only grow, so one last written before `since` holds nothing new.
function logFiles(home, since) {
  const files = [];
  const walk = dir => {
    let entries; try { entries = readdirSync(dir); } catch { return; }
    for (const name of entries) {
      const path = join(dir, name);
      let s; try { s = statSync(path); } catch { continue; }
      if (s.isDirectory()) walk(path); else if (path.endsWith('.jsonl') && s.mtimeMs >= since) files.push(path);
    }
  };
  const projects = join(home, '.claude/projects');
  if (existsSync(projects)) for (const d of readdirSync(projects)) if (/today/i.test(d)) walk(join(projects, d));
  walk(join(home, '.codex/sessions'));
  return files;
}

// Timestamps of activity on TODAY within [since, until).
export function timestamps({ since, until, home = homedir() }) {
  const out = [];
  for (const file of logFiles(home, since)) {
    const codex = file.includes('/.codex/');
    let today = !codex; const found = [];
    for (const line of lines(file)) {
      if (!line) continue;
      let row; try { row = JSON.parse(line); } catch { continue; }
      if (codex && /today/i.test(row.payload?.cwd || row.cwd || '')) today = true;
      const t = Date.parse(row.timestamp || '');
      if (Number.isFinite(t) && t >= since && t < until) found.push(t);
    }
    if (today) out.push(...found);
  }
  return out;
}

export function activeHours(stamps, gapMinutes = GAP_MINUTES) {
  const sorted = [...stamps].sort((a, b) => a - b), gap = gapMinutes * 60000;
  let total = 0, start = null, last = null;
  for (const t of sorted) {
    if (last !== null && t - last > gap) { total += last - start; start = t; }
    if (start === null) start = t;
    last = t;
  }
  if (start !== null) total += last - start;
  return total / 3600000;
}

export function measure({ since, until = Date.now(), home } = {}) {
  return activeHours(timestamps({ since, until, home }));
}

// Pure: new ledger and index for `measured` extra hours up to `through`.
export function bump({ index, ledger, measured, through }) {
  if (!DEV_HOURS_LINE.test(index)) throw new Error('index.html: DEV_HOURS line not found');
  if (!Number.isFinite(ledger?.hours) || !Number.isFinite(Date.parse(ledger?.through || ''))) throw new Error(LEDGER + ': unreadable');
  // Keep minutes in the ledger so rounding never loses time across many small cuts.
  const hours = Math.round((ledger.hours + Math.max(0, measured)) * 10000) / 10000;
  return {
    hours,
    ledger: { ...ledger, hours, through },
    index: index.replace(DEV_HOURS_LINE, line => line.replace(/'[\d.]+h'/, `'${Math.round(hours)}h'`)),
  };
}

if (process.argv[1]?.endsWith('dev-hours.mjs')) {
  const ledger = JSON.parse(readFileSync(new URL('../' + LEDGER, import.meta.url), 'utf8'));
  const measured = measure({ since: Date.parse(ledger.through) });
  console.log(`Since ${ledger.through}: +${measured.toFixed(1)}h agent-active → ${Math.round(ledger.hours + measured)}h`);
}
