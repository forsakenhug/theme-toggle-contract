import test from 'node:test';
import assert from 'node:assert/strict';
import { checkThemeToggle } from './index.mjs';

function factory(next, { losesChoice = false, closed = [] } = {}) {
  return async (system) => {
    let preference = null;
    const appearance = () => preference ?? system;
    return {
      snapshot: async () => ({ appearance: appearance(), preference }),
      toggle: async () => { preference = next(preference, appearance()); },
      reload: async () => { if (losesChoice) preference = null; },
      close: async () => { closed.push(system); },
    };
  };
}
const fromAppearance = (_, current) => current === 'light' ? 'dark' : 'light';

test('checks both OS modes and releases each isolated driver', async () => {
  const closed = [];
  await checkThemeToggle(factory(fromAppearance, { closed }));
  assert.deepEqual(closed, ['light', 'dark']);
});
test('rejects comparison to unresolved preference on the first click', async () => {
  const closed = [];
  await assert.rejects(checkThemeToggle(factory(pref => pref === 'light' ? 'dark' : 'light', { closed })), /light: first toggle/);
  assert.deepEqual(closed, ['light']);
});
test('rejects dark-mode-only failures as well', async () => {
  const open = system => factory((_, appearance) => system === 'dark' ? 'dark' : fromAppearance(null, appearance))(system);
  await assert.rejects(checkThemeToggle(open), /dark: first toggle/);
});
test('rejects preference lost when the page reloads', async () => {
  await assert.rejects(checkThemeToggle(factory(fromAppearance, { losesChoice: true })), /light: preference after reload/);
});
