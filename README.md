# Theme Toggle Contract

Catch a first theme toggle that changes the stored setting without changing what the user sees. The check runs on a fresh light system and a fresh dark system, then tests both visible appearance and persistence across reload.

```js
import { checkThemeToggle } from './index.mjs';

// openThemeDriver must create fresh isolated storage and emulate the requested OS theme.
await checkThemeToggle(openThemeDriver);
```

Your driver implements `snapshot()` (returns exactly `{ appearance, preference }`),
`toggle()` (activates the control), `reload()` (preserves storage), and optionally
`close()` (releases the page). Return `null` for an unset preference. Read the actual
applied appearance, not the same raw preference used by the toggle.

Run `node --test test.mjs`. The self-tests use in-memory drivers, not a browser.
