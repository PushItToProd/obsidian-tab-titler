# Development

## Setup

Use Node.js 22.18 or later. The tests import TypeScript sources directly
through Node's type stripping, which older versions lack. The release workflow
uses Node 24.

```sh
npm ci
```

## Build and test

| Command         | Does                                                       |
| --------------- | ---------------------------------------------------------- |
| `npm run dev`   | Rebuilds `main.js` on every change, with inline sourcemaps |
| `npm run build` | Type-checks with `tsc` and writes a minified `main.js`     |
| `npm test`      | Runs `tests/*.mjs` with `node --test`                      |
| `npm run lint`  | Runs ESLint with `eslint-plugin-obsidianmd`                |

Both build commands write `main.js` to the repository root.

## Try it in a vault

Copy `main.js` and `manifest.json` into
`<vault>/.obsidian/plugins/tab-titler/`. Then reload plugins under
**Settings → Community plugins → Installed plugins** and enable
**Tab Titler**.

## Release

The tag-triggered workflow at
[.github/workflows/release.yml](.github/workflows/release.yml) builds `main.js`,
attests its build provenance, and creates a draft GitHub release with `main.js`
and `manifest.json` attached.

1. If the release needs a newer Obsidian API, raise `minAppVersion` in
   `manifest.json`.
2. Run `npm version patch`, `npm version minor`, or `npm version major`. This
   bumps `package.json` and `manifest.json`, maps the new version to
   `minAppVersion` in `versions.json`, commits, and tags. `.npmrc` drops the
   `v` prefix from the tag, as Obsidian requires.
3. Push the commit and the tag: `git push && git push origin <version>`.
4. Add release notes to the draft on GitHub and publish it.

Anyone can verify that a downloaded `main.js` came from this workflow with
`gh attestation verify main.js --repo PushItToProd/obsidian-tab-titler`.
