import type { GameDef } from './types.js';
import { snakeGame } from './snake.js';
import { blastGame } from './blast.js';
import { paddleGame } from './paddle.js';
import { blocksGame } from './blocks.js';
import { sprintGame } from './sprint.js';
import { tanksGame } from './tanks.js';
import { doodleGame } from './doodle.js';
import { chainGame } from './chain.js';
import { imposterGame } from './imposter.js';
import { wordrushGame } from './wordrush.js';
import { lexiconGame } from './lexicon.js';

// Every game the arcade offers, in menu order: action first, then party games.
export const GAMES: GameDef[] = [snakeGame, blastGame, paddleGame, blocksGame, sprintGame, tanksGame, doodleGame, chainGame, imposterGame, wordrushGame, lexiconGame];

export function gameById(id: string): GameDef | undefined {
  return GAMES.find((g) => g.id === id);
}

/** Match a typed name ("snake", "Snake Arena", "sn") to a game. */
export function findGame(query: string): GameDef | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    GAMES.find((g) => g.id === q || g.title.toLowerCase() === q) ??
    GAMES.find((g) => g.id.startsWith(q) || g.title.toLowerCase().startsWith(q)) ??
    GAMES.find((g) => g.title.toLowerCase().includes(q))
  );
}
