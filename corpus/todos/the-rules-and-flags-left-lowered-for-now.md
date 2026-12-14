---
title: The rules and flags left lowered for now
created: 2026-12-01
status: done
tags: [house-style]
---

# The rules and flags left lowered for now

**Done on 2026-12-14 in [brief 26](../briefs/done/26-the-mafia-game-loses-its-import-loop.md).** No rule or flag is
left lowered.

Until 2026-12-01 each of these sat in its config as a dated comment. The no-comments pass (house style rule 24) took
the comments out, and a lowered rule or a flag left off kept its "what turns it back" here. An item closed when its
config was back to the house default; the todo closed with the last one.

- **`.dependency-cruiser.cjs`** (closed 2026-12-14). `no-circular` was a warning from 2026-11-11: the mafia game's
  command, its phases and its DMs imported each other, breaking the load-order cycle with dynamic imports. Brief 26 put
  the modules in one direction and dropped the override, so cycles are errors again.
