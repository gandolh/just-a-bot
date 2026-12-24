# Task 51: The raw HTML parser moves to 9.2.2

**Depends on:** none.

**Builder:** Sonnet: one lockfile change and two builds.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

The docs site can drop text without a word. `package.json` forces `parse5` 8 for every package, and `hast-util-raw`
is locked at 9.1.0, which was written for `parse5` 7. With that pair a raw HTML block in a Markdown file that ends in
text loses the text. Version 9.2.2 asks for `parse5` 8 itself and reads the same input right.

No tracked Markdown file here has such a block today, so nothing is wrong on the site. It would show the first time
someone writes one.

## Decisions

All settled. None is open.

- **`npm update hast-util-raw`,** nothing else: no other package moves, and no override is added or removed.
- **Search the corpus for `hast-util-raw` and `parse5` first.** If a decision there pins either one, stop and say so.

## Files you OWN

- `package-lock.json`

## Files you must NOT touch

- `package.json`, unless the update can't be made without it; then stop and say why.

## What to do

1. Read what the corpus says about the two packages.
2. `npm update hast-util-raw`. The lockfile's diff names `hast-util-raw` and nothing that isn't pulled in by it.
3. Build the docs site before and after from a clean cache and compare the built pages: they read the same.

## Acceptance

- `npm ls hast-util-raw` shows 9.2.2 and exits 0.
- A scratch Markdown file with `<div>y` built through the site's own pipeline keeps the `y`. The file isn't committed.
- The built pages are the same before and after, apart from hashed file names.
- `npm run check` exits 0.

## Outcome

Built on 2026-12-25, in the commit ending "(brief 51)". Not deployed.

- The corpus pins neither package. The root override of `parse5` to 8 stays, for the others that still ask for 7.
- `npm update hast-util-raw` moved one entry of the lockfile, 9.1.0 to 9.2.2, and one package on disk. `npm ls
  hast-util-raw` exits 0 and `npm audit` is still at 0.
- A page that ends in `<div>y`, built through the site's own pipeline: an empty `div` before, `<div>y` after. The page
  wasn't committed.
- **The built pages are not the same byte for byte, and they read the same.** Both builds from a clean cache, 108 files
  each: 41 are the same, the search index among them, and 18 differ in the hashes of script names only. The runtime
  script differs in its table of those hashes. The other 48 are 24 pages with a table and their 24 scripts: the old
  parser put a run of blank lines in front of each table, and 9.2.2 doesn't. Without those blank lines (and the
  minifier's one-letter names) they are the same.
- In a browser at 1280 and 390 pixels wide, all 24 pages have the same words, the same height and the same picture
  before and after.
