import type { HangmanGame } from "./game.ts";

const GALLOWS = [
  ["    ┌───┐", "    │    ", "    │    ", "    │    ", "    │    ", "    └────"],
  ["    ┌───┐", "    │   O", "    │    ", "    │    ", "    │    ", "    └────"],
  ["    ┌───┐", "    │   O", "    │   |", "    │    ", "    │    ", "    └────"],
  ["    ┌───┐", "    │   O", "    │  /|", "    │    ", "    │    ", "    └────"],
  ["    ┌───┐", "    │   O", "    │  /|\\", "    │    ", "    │    ", "    └────"],
  ["    ┌───┐", "    │   O", "    │  /|\\", "    │  / ", "    │    ", "    └────"],
  ["    ┌───┐", "    │   O", "    │  /|\\", "    │  / \\", "    │    ", "    └────"],
];

export function renderState(game: HangmanGame): string {
  const frame = GALLOWS[Math.min(game.wrongLetters.length, GALLOWS.length - 1)];
  if (frame === undefined) throw new Error("hangman has no gallows frames");
  const gallows = frame.join("\n");

  const wordDisplay = game.revealed.join(" ");
  const wrongDisplay = game.wrongLetters.length > 0 ? game.wrongLetters.join(", ") : "none";

  const lines = [
    `**Category:** ${game.category}`,
    `**Word:** \`${wordDisplay}\``,
    `**Wrong:** ${wrongDisplay} (${game.wrongLetters.length}/${game.maxWrong})`,
    "",
    `\`\`\``,
    gallows,
    `\`\`\``,
  ];

  return lines.join("\n");
}
