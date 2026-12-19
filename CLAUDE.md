# Tab Titler

Tab Titler is an Obsidian plugin that rewrites the labels on Markdown tabs using
ordered regex rules. [README.md](README.md) describes the user-facing behavior.
[DEV_README.md](DEV_README.md) covers local installation and releases.

## Code layout

- `src/main.ts` wires up the plugin: loads rules, registers workspace and vault
  events, and restores the original titles on unload.
- `src/rules.ts` validates saved rules, compiles them, and computes a tab title.
  It has no Obsidian dependency.
- `src/tabs.ts` applies titles to tab labels and watches each rewritten label
  with a `MutationObserver`, because Obsidian redraws labels after renames and
  file switches.
- `src/settings.ts` is the settings tab.
- `tests/titles.mjs` runs under `node --test`.

## Validation

Run `npm test`, `npm run lint`, and `npm run build` before calling a change
done. `npm run build` also type-checks with `tsc`. CI runs only lint and build.

The tests import the `.ts` sources directly through Node's type stripping, so
they need Node 22.18 or later. The `obsidian` package ships types only and has
no runtime code. A module the tests import may therefore use only `import type`
from `obsidian`. The tests stub `MutationObserver` and pass a fake `Workspace`.

## Constraints

- Tab labels come from the undocumented `WorkspaceLeaf.tabHeaderInnerTitleEl`
  property. Obsidian does not expose it in its types, so `tabs.ts` casts to
  reach it and skips `WorkspaceLeaf`s where it is missing.
- `minAppVersion` is 1.2.3. Obsidian 1.13 and later render the settings tab
  from `getSettingDefinitions()` and never call `display()`. Older versions
  call `display()`, which renders the same definitions by hand. Keep both paths
  working when changing settings.
- `isDesktopOnly` is `false`, so don't use Node or Electron APIs in `src/`.
- `eslint-plugin-obsidianmd` enforces Obsidian's plugin guidelines, including
  sentence case for UI strings.
- The plugin makes no network requests and reads no note contents. Keep it
  that way unless a feature requires otherwise.
- Register every listener, observer, and timer through the plugin's
  `register*` helpers or clean it up in a `this.register()` callback, so
  disabling the plugin leaves no listeners behind and restores every title.
- Don't rename the plugin `id` in `manifest.json`.
- `main.js` is a build output and is gitignored.

## References

- [Obsidian developer docs](https://docs.obsidian.md)
- [Plugin guidelines](https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines)
- [Obsidian style guide](https://help.obsidian.md/style-guide) should be
  followed for UI copy
