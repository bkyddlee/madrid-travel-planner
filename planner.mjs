import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { pathToFileURL } from 'node:url';
import { researchRun } from './research.mjs';

const local = new URL('./.local/', import.meta.url);
const profileFile = new URL('profile.json', local);
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const save = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 });
const read = file => JSON.parse(readFileSync(file, 'utf8'));

export function parseSchedule(input) {
  if (input.toLowerCase() === 'none') return [];
  return input.split(';').map(entry => {
    const match = entry.trim().match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/i);
    if (!match) throw new Error('Use entries like Mon 09:00-10:30, separated by semicolons, or type none.');
    const [, name, fromHour, fromMinute, toHour, toMinute] = match;
    const start = Number(fromHour) * 60 + Number(fromMinute);
    const end = Number(toHour) * 60 + Number(toMinute);
    if (end <= start) throw new Error('Each class must end later on the same day.');
    return { day: days.findIndex(day => day.toLowerCase() === name.toLowerCase()), start, end };
  });
}

export function findWindows(schedule, timeZone, now = new Date()) {
  // UTC arithmetic here represents local calendar labels, not elapsed travel time.
  const today = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const start = Date.parse(today + 'T00:00:00Z');
  const weekday = (new Date(start).getUTCDay() + 6) % 7;
  const timeParts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const time = Object.fromEntries(timeParts.map(part => [part.type, part.value]));
  const currentMinute = Number(time.hour) * 60 + Number(time.minute) + (Number(time.second) > 0 ? 1 : 0);
  const cutoff = currentMinute + 28 * 1440;
  const blocks = [];
  for (let dayOffset = 0; dayOffset <= Math.ceil(cutoff / 1440); dayOffset += 1) {
    for (const lesson of schedule) {
      if (lesson.day === (weekday + dayOffset) % 7) {
        blocks.push({
          start: dayOffset * 1440 + lesson.start - 60,
          end: dayOffset * 1440 + lesson.end,
        });
      }
    }
  }
  blocks.sort((a, b) => a.start - b.start);
  const label = minutes => new Date(start + minutes * 60_000).toISOString().slice(0, 16);
  let cursor = currentMinute;
  const windows = [];
  for (const block of blocks) {
    const end = Math.min(block.start, cutoff);
    if (end > cursor) windows.push({ start: label(cursor), end: label(end) });
    cursor = Math.max(cursor, block.end);
    if (cursor >= cutoff) break;
  }
  if (cursor < cutoff) windows.push({ start: label(cursor), end: label(cutoff) });
  return windows;
}

async function showResearch(directory) {
  console.log('Researching destinations, transport, stays and activities. This can take a few minutes.');
  try {
    const result = await researchRun(directory, { onProgress: message => console.log(message) });
    console.log('\n' + readFileSync(result.path, 'utf8'));
    console.log('Saved trip plan: ' + result.path);
  } catch (error) {
    throw new Error(error.message + '\nRetry without re-entering your details: node planner.mjs research ' + JSON.stringify(directory));
  }
}

async function main() {
  const [command, directory, proposal, ...decision] = process.argv.slice(2);
  if (command === 'research') {
    if (!directory) throw new Error('Usage: node planner.mjs research RUN_DIR');
    await showResearch(resolve(directory));
    return;
  }
  if (command === 'save') {
    if (!directory || !proposal || !decision.join(' ').trim()) throw new Error('Usage: node planner.mjs save RUN_DIR PROPOSAL.md "Your decision"');
    const run = resolve(directory);
    const input = read(join(run, 'input.json'));
    const markdown = readFileSync(proposal, 'utf8').trim();
    if (!markdown) throw new Error('The proposal file is empty.');
    save(join(run, 'output.json'), { runId: input.runId, proposal: markdown, decision: decision.join(' ') });
    console.log(join(run, 'output.json'));
    return;
  }
  if (command !== 'start') throw new Error('Usage: node planner.mjs start | research RUN_DIR | save RUN_DIR PROPOSAL.md DECISION');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ask = async prompt => (await rl.question(prompt)).trim();
  try {
    const location = await ask('Current city (Enter for Madrid): ') || 'Madrid';
    const scheduleText = await ask('Weekly classes (Mon 09:00-10:30; Tue 14:00-15:00, or none): ');
    const schedule = parseSchedule(scheduleText);
    const groupSize = Number(await ask('How many people are going, including you? '));
    if (!Number.isSafeInteger(groupSize) || groupSize < 1) throw new Error('Enter a positive whole number for group size.');
    let preferences;
    try { preferences = read(profileFile); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      preferences = {
        interests: await ask('What do you like doing? '),
        visited: await ask('Where have you already been? '),
        wishlist: await ask('Where would you like to go? '),
      };
      mkdirSync(local, { recursive: true, mode: 0o700 });
      save(profileFile, preferences);
    }
    const timeZone = location.toLowerCase() === 'madrid' ? 'Europe/Madrid' : Intl.DateTimeFormat().resolvedOptions().timeZone;
    const runId = randomUUID();
    const run = new URL(`runs/${runId}/`, local);
    mkdirSync(run, { recursive: true, mode: 0o700 });
    save(new URL('input.json', run), { runId, location, timeZone, groupSize, schedule: scheduleText, preferences, windows: findWindows(schedule, timeZone) });
    const runPath = new URL('.', run).pathname;
    console.log('Trip details saved. Searching online for travel options…');
    rl.close();
    await showResearch(runPath);
  } finally {
    rl.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
