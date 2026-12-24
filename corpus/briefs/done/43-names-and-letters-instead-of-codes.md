# Task 43: Names and letters instead of codes in trivia, Connect Four and quotes

**Depends on:** none.

**Builder:** Sonnet: a few strings, one request parameter and tests.

**Before you start:** run `brief-board guide`.

Filed 2026-12-23 by the third improvements sweep over the estate's repos. The code was read again before filing. Line
numbers are from that day.

## Context

Connect Four, trivia and saved quotes show raw codes such as `<@111111111111111111>` where a player's name should be,
and trivia can ask about "Pok&eacute;mon".

Paths are under `bots/discord/src/`. Discord shows a mention only in an embed's description and in field values. In a
footer it stays text, and so do the `**` of bold. Task 32 fixed the same fault in the trade card's field names. A
search of every footer, title and author line found these three left:

| Where | What the footer says today |
|---|---|
| `connect-four/view.ts:62`, on every turn, at a win and when time runs out | `🔴 <@111111111111111111>'s turn` |
| `commands/trivia.ts:43` and `:16` | `🏆 <@111111111111111111> got it!`, `The answer was **12**` |
| `commands/quote.ts:289` | `dan · saved by <@111111111111111111> · ID: a1b2c3d4` |

The letters are a second cause with the same look. The Open Trivia Database sends HTML codes unless it is asked
otherwise, and `trivia/decode.ts` knows 33 of them by name. `&eacute;`, `&ouml;`, `&ntilde;` and `&Uuml;` are not
among them. `&frac12;` is, but the pattern on line 40 takes letters only, so it never matches.

## Decisions

All settled. None is open.

- **Names, not mentions, in the three footers.** The layout stays. The mentions in the description of Connect Four
  stay too.
- **Connect Four:** `Match` carries both players' `displayName`, taken when the match starts. The bot stays "🤖 Bot".
- **Trivia:** the winner's `displayName`, and the answer without `**`.
- **Quotes:** a new quote stores `savedByTag` beside `savedBy`, the way `authorTag` is stored today. A quote saved
  before this has none, and its footer leaves "saved by" out. No request to Discord to look a name up.
- **Trivia asks with `encode=url3986`** and reads every text field with `decodeURIComponent`. `trivia/decode.ts` goes.
  A text that can't be decoded falls into the `catch` that is there and gives a bundled question.

## Files you OWN

- `bots/discord/src/connect-four/view.ts`, `bots/discord/src/commands/connect-four.ts`
- `bots/discord/src/trivia/`, `bots/discord/src/commands/trivia.ts`
- `bots/discord/src/commands/quote.ts`, `bots/discord/src/quotes/store.ts`
- Their tests, `docs/discord/trivia/README.md`, `docs/discord/quotes/README.md`, `corpus/`

## Files you must NOT touch

- Any `.env`. Tests use a stand-in `fetch`, never the real trivia service.

## What to do

1. Write the tests first: the footer in play, at a win and at a timeout, both ends of a trivia round, a quote with and
   without `savedByTag`, and a trivia answer with `Pok%C3%A9mon`, `%26` and `%C2%BD`.
2. Make the changes and delete the decoder.
3. Correct the manual: how trivia gets its letters, and the quote footer ("saver mention"). The trivia manual also
   says 50 bundled questions, and there are 49.

## Acceptance

- No footer holds `<@` or `**`.
- "Pokémon", "½" and "&" come out right in the question, the four answers and the category.
- `npm run check` exits 0. Deploy step: `server`, the owner's.

## Outcome (2026-12-24)

Built as written; the commit's subject ends in `(brief 43)`. The footers carry display names, a new quote stores
`savedByTag`, trivia asks with `encode=url3986` and `trivia/decode.ts` is gone. Tic-tac-toe has no footer and still
writes mentions in the message text, where Discord shows them as names. Not deployed, and not tried in Discord.

Owner step: `node cli.ts just-a-bot server` from vps-deploy.
