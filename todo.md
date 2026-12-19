## Core features

- [x] support named capture groups
- [ ] add startup validation that the undocumented `tabHeaderInnerTitleEl` property we use exists and display a warning if it doesn't or isn't the type we expect
- [ ] when the replacement is empty, show the user that it won't be applied
- [ ] allow giving rules names
- [ ] allow toggling individual rules on and off

Quick ones

- [ ] `git mv tests/{titles,rules}.mjs`
- [ ] set `minAppVersion=1.13` so we don't have to maintain backwards compatibility

## Wishlist

- [ ] allow showing a title from a configurable frontmatter field (e.g. show the value of the frontmatter field `title`)
- [ ] consider how (and whether) to enable more complex modifications, along the lines of VS Code's `workbench.editor.customLabels.patterns`. potential ideas:
  - match on full Vault-relative path so folders can be matched as well
  - support simpler glob-style matching so using regex isn't always required
  - don't stop evaluation on the first matched rule
  - provide variables like `${dirname}` and `${dirname[N]}` (exact naming/syntax TBD) just as VS Code does
