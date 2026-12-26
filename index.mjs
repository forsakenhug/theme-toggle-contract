import assert from 'node:assert/strict';

/**
 * A driver factory opens an isolated preference store and emulates an OS theme.
 * snapshot() returns { appearance: 'light'|'dark', preference: null|'system'|'light'|'dark' }.
 * toggle() activates the real control; reload() preserves the preference store.
 */
export async function checkThemeToggle(open) {
  for (const system of ['light', 'dark']) {
    const opposite = system === 'light' ? 'dark' : 'light';
    const driver = await open(system);
    try {
      const initial = await driver.snapshot();
      assert.equal(initial.appearance, system, system + ': initial appearance');
      assert.ok(initial.preference === null || initial.preference === 'system', system + ': use a fresh store');
      await driver.toggle();
      assert.deepEqual(await driver.snapshot(), { appearance: opposite, preference: opposite }, system + ': first toggle');
      await driver.reload();
      assert.deepEqual(await driver.snapshot(), { appearance: opposite, preference: opposite }, system + ': preference after reload');
      await driver.toggle();
      assert.deepEqual(await driver.snapshot(), { appearance: system, preference: system }, system + ': second toggle');
    } finally {
      await driver.close?.();
    }
  }
}
