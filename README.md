# Tab Titler

> [!WARNING]
> This plugin uses the undocumented `tabHeaderInnerTitleEl` property in
> Obsidian's `WorkspaceLeaf` API. If Obsidian removes or changes that property,
> this plugin will stop working. Using with other plugins that also manipulate
> tab titles may have unintended behavior.

Tab Titler lets you rewrite the labels shown on Obsidian tabs using regular
expressions. For example, here's a note created with Obsidian's unique notes
core plugin showing the [example rule](#example-stripping-unique-note-ids) from
below in effect:

![screenshot showing an Obsidian note titled "202612191148 unique note with a long numeric prefix", with its tab title rewritten to remove the numeric prefix](assets/screenshot-rewritten-tab-title.png)

This plugin only rewrites titles of Markdown files when displayed in tabs.
Non-`.md` files and titles shown in search results, breadcrumbs, etc. aren't
affected.

## Motivation

I use the Obsidian unique notes plugin, which adds unique numeric prefixes based
on the current time to note titles, but I still like to give my notes titles
with details for context. The problem is that, due to the numeric prefixes, my
tab bar ends up looking like this:

![A screenshot of a rather crowded Obsidian tab bar. We can see a number of tabs that have titles starting with a unique note numeric prefix, all truncated before any meaningful text is visible.](assets/screenshot-unique-notes-with-useless-titles.png)

I have a Tab Titler rule that matches the pattern `\d{12}\s+(?<title>.+)` and
replaces it with `${title}`, which turns the above into this:

![A screenshot of the same Obsidian tab bar with the same tabs as the previous screenshot, but now each of them at least shows the first 1-2 words of each note's title after the numeric prefix.](assets/screenshot-unique-notes-with-prefixes-hidden.png)

## Install

[Download the latest release from
GitHub](https://github.com/PushItToProd/obsidian-tab-titler/releases/latest) (or
[build locally](#build)) and, from the download/build directory, copy `main.js`
and `manifest.json` to `${YOUR_OBSIDIAN_VAULT}/.obsidian/plugins/tab-titler`.

```sh
cd "${DOWNLOAD_DIR:?}" &&
plugin_dir="${YOUR_OBSIDIAN_VAULT:?}/.obsidian/plugins/tab-titler" &&
mkdir -p "$plugin_dir" &&
cp main.js manifest.json "$plugin_dir"
```

Then go to **Settings → Community plugins → Installed plugins**, reload
your installed plugins, and enable the **Tab Titler** plugin.

![screenshot showing the "Reload plugins" button highlighted](assets/screenshot-reload-plugins.png)

## Configuring rules

Open **Settings → Tab Titler** and select **Add rule**.

Each rule consists of a pattern and a replacement string.

A **Pattern** is a case-sensitive [JavaScript regular
expression](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Cheatsheet).
Patterns must match the entire filename without the folder or final `.md`. Use
wildcards to match substrings (e.g. `.*draft.*` will match any title containing
`draft`).

Only the first matched rule gets applied, so you can't chain multiple rules
together. You can reorder rules with the up and down arrows to control which
rules take priority.

The **Replacement** string will replace the entire note title. To reuse parts of
the original note title, you can use numbered or named regex capture groups:

- `\0` expands to the full matched string, while `\1`, `\2`, ... expand to the
  contents of the 1st, 2nd, ... capture groups.
  - To avoid ambiguity, numbered replacements are greedy, so `\10` is always the
    10th capture group, never the 1st capture group followed by a literal `0`.
    If for some reason you want to do that, you can write `${1}0` instead.
  - Escape a backslash with a backslash `\\` to write a verbatim backslash.
- `${title}` expands to the contents of the capture group named `title`. This
  works for numbered capture groups, too: `${0}`, `${1}`, `${2}`, ... are
  equivalent to `\0`, `\1`, `\2`, ...

Rules with an empty replacement are ignored.

### Example: stripping unique note IDs

This rule will transform a note title like `202612191148 unique note with a
long numeric prefix.md` to `unique note with a long numeric prefix`.

| Field       | Value                   |
| ----------- | ----------------------- |
| Pattern     | `\d{12}\s+(?<title>.+)` |
| Replacement | `${title}`              |

![screenshot showing Tab Titler settings with the above settings applied](assets/screenshot-tab-titler-settings.png)

This yields the replacement from the first screenshot in this README:

![screenshot showing an Obsidian note titled "202612191148 unique note with a long numeric prefix", with its tab title rewritten to remove the numeric prefix](assets/screenshot-rewritten-tab-title.png)

## Build

Use Node.js 24 and npm. Run `npm ci`, `npm test`, `npm run lint`, and
`npm run build`. Copy `main.js` and `manifest.json` into
`<vault>/.obsidian/plugins/tab-titler/`. Reload Obsidian and enable
**Tab Titler** under **Settings → Community plugins**.
