---
title: The rules and flags left lowered for now
created: 2026-12-01
status: open
tags: [house-style]
---

# The rules and flags left lowered for now

Until 2026-12-01 each of these sat in its config as a dated comment. The no-comments pass (house style rule 24) took
the comments out, and a lowered rule or a flag left off now keeps its "what turns it back" here. Close an item when the
config is back to the house default; the todo closes with the last one.

- **`.dependency-cruiser.cjs`.** A warning for now (2026-11-11): the mafia game's command, its phases and its DMs import each other, breaking the load-order cycle with dynamic imports. When the phases take what they call as arguments instead, this goes and cycles are errors again.
