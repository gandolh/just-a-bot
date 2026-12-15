---
title: typedoc keeps minimatch 10
created: 2026-12-14
status: promoted
tags: [deps, docs]
---

# typedoc keeps minimatch 10

Promoted 2026-12-15 to [task 29](../briefs/done/29-the-docs-site-drops-typedoc.md): the owner chose to drop typedoc.

`npm audit` reports 2 moderate findings (denial of service in `minimatch` 7.0.0 to 11.0.7) in
`node_modules/typedoc/node_modules/minimatch` 10.2.6. They are accepted: typedoc reads only this repo's own entry
points at docs-build time, so no pattern from outside ever reaches it.

The way to zero is an override `typedoc > minimatch ^11`, but typedoc 0.28.20 calls a minimatch function that
version 11 made private, and the docs build fails with `mini.matchOne is not a function`. Drop the exception when a
typedoc release works with minimatch 11, then add the override and run the docs build.
