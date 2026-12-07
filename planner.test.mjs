import test from 'node:test';
import assert from 'node:assert/strict';
import { findWindows, parseSchedule } from './planner.mjs';

test('the supplied class schedule allows a continuous midweek trip', () => {
  const schedule = parseSchedule('Mon 09:00-11:00; Mon 13:00-15:00; Tue 11:00-13:00');
  const windows = findWindows(schedule, 'Europe/Madrid', new Date('2026-11-18T10:00:00Z'));
  assert.deepEqual(windows[0], { start: '2026-11-18T11:00', end: '2026-11-23T08:00' });
  assert.deepEqual(windows[2], { start: '2026-11-23T15:00', end: '2026-11-24T10:00' });
});
test('no classes produces one continuous 28-day window', () => {
  const windows = findWindows([], 'Europe/Madrid', new Date('2026-11-20T20:00:00Z'));
  assert.deepEqual(windows, [{ start: '2026-11-20T21:00', end: '2026-12-18T21:00' }]);
});
test('overlapping classes and buffers leave only actual free gaps', () => {
  const schedule = parseSchedule('Wed 11:00-12:00; Wed 11:30-13:00; Wed 14:00-15:00');
  const windows = findWindows(schedule, 'Europe/Madrid', new Date('2026-11-18T10:00:00Z'));
  assert.equal(windows[0].start, '2026-11-18T15:00');
  assert.equal(windows[0].end, '2026-11-25T10:00');
});
test('early Monday classes reserve their buffer on Sunday', () => {
  const windows = findWindows(parseSchedule('Mon 00:30-01:30'), 'Europe/Madrid', new Date('2026-11-22T10:00:00Z'));
  assert.deepEqual(windows[0], { start: '2026-11-22T11:00', end: '2026-11-22T23:30' });
});
test('labels use local time across daylight-saving changes', () => {
  const windows = findWindows(parseSchedule('Mon 09:00-11:00'), 'Europe/Madrid', new Date('2027-03-26T14:00:00Z'));
  assert.deepEqual(windows[0], { start: '2027-03-26T15:00', end: '2027-03-29T08:00' });
});
test('schedule syntax and backward class times fail clearly', () => {
  for (const input of ['', 'Monday 9-10', 'Fri 25:00-26:00', 'Mon 12:00-11:00']) assert.throws(() => parseSchedule(input));
  assert.deepEqual(parseSchedule('none'), []);
});
