# Tab Titler

Tab Titler changes the labels of open Markdown tabs in Obsidian.
It leaves filenames, note content, inline titles, and search results alone.

## Configure rules

Open **Settings → Tab Titler** and select **Add rule**. To hide a 12-digit
timestamp followed by whitespace, enter the following values.

| Field | Value |
| --- | --- |
| Pattern | `(\d{12})\s+(.+)` |
| Replacement | `\2` |

The tab for `202611010637 agent skills and plugins to check out.md` shows
`agent skills and plugins to check out`. The tab for `45 ideas.md` still shows
`45 ideas`.

Enter a case-sensitive JavaScript regular expression without enclosing slashes.
The pattern must match the entire filename without the folder or final `.md`.
Use `.*draft.*` to match any title containing `draft`.

In a replacement, use `\0` for the full title, `\1` for the first capture,
and `\\` for a literal backslash. Dollar signs are literal.

All consecutive digits after a backslash form one group number.
For example, `\10` requires at least ten capture groups. With the pattern
`(.*?)zero`, the replacement `\10` is an error. You can't use it to display
`foozero` as `foo0`. An optional group that exists but didn't match
contributes an empty string.

Use the arrows to change rule order. Tab Titler skips rules with empty
replacements and shows errors beside invalid patterns or replacements.
Only the first valid, nonempty rule that matches runs.
It starts with no rules. Deleting all rules or disabling the plugin restores
the default titles.

## Build and install

Use Node.js 24 and npm. Run `npm ci`, `npm test`, `npm run lint`, and
`npm run build`. Copy `main.js` and `manifest.json` into
`<vault>/.obsidian/plugins/tab-titler/`. Reload Obsidian and enable
**Tab Titler** under **Settings → Community plugins**.

The plugin writes directly to Obsidian's undocumented `tabHeaderInnerTitleEl`.
If Obsidian removes that element, the plugin skips the affected tabs.
