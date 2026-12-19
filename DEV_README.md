# Development

## How to use

- Clone this repo.
- Make sure your NodeJS is at least v18 (`node --version`).
- `npm i` to install dependencies.
- `npm run dev` to start compilation in watch mode.

## Build

Use Node.js 24 and npm. Run `npm ci`, `npm test`, `npm run lint`, and
`npm run build`. Copy `main.js` and `manifest.json` into
`<vault>/.obsidian/plugins/tab-titler/`. Reload Obsidian and enable
**Tab Titler** under **Settings → Community plugins**.

## Manually installing the plugin

- Copy over `main.js`, `styles.css`, `manifest.json` to your vault `VaultFolder/.obsidian/plugins/your-plugin-id/`.

## Releasing new versions

This repo includes a GitHub Actions workflow, [`.github/workflows/release.yml`](.github/workflows/release.yml), that builds your plugin and drafts a release whenever you push a tag.

- If your new release needs a newer version of Obsidian, update `minAppVersion` in `manifest.json` first.
- Run `npm version patch`, `npm version minor` or `npm version major`. This bumps the version in `package.json` and `manifest.json`, and adds the new version to `versions.json` so older versions of Obsidian can download a compatible older version of your plugin.
- `npm version` also commits these changes and tags the commit with the new version, such as `1.0.1`, so you don't need to create the tag yourself. The tag has no `v` prefix, because `.npmrc` sets `tag-version-prefix=""`.
- Push the commit and the tag, for example `git push` and then `git push origin 1.0.1`.
- The workflow then builds `main.js`, creates a [build provenance attestation](https://docs.github.com/en/actions/security-for-github-actions/using-artifact-attestations/using-artifact-attestations-to-establish-provenance-for-builds) for `main.js` and `styles.css` (if present), and creates a draft GitHub release with `manifest.json`, `main.js` and `styles.css` attached.
- Open the draft on your repo's Releases page, add release notes, and publish it.

Users can check that a release file was built by your workflow from your repository with `gh attestation verify main.js --repo <owner>/<repo>`. Artifact attestations are available for public repositories.

If you do not use GitHub Actions, you can release by hand instead:

- Update the version in `manifest.json` and add it to `versions.json` (or run `npm version` as above).
- Run `npm run build`.
- Create a new GitHub release using your new version number as the "Tag version". Use the exact version number, don't include a prefix `v`. See here for an example: https://github.com/obsidianmd/obsidian-sample-plugin/releases
- Upload the files `manifest.json`, `main.js`, `styles.css` as binary attachments. Note: The manifest.json file must be in two places, first the root path of your repository and also in the release.
- Publish the release.