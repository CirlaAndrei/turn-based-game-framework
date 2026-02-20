import { BaseGameState, GameDefinition, Player } from './types';
import { Game } from './game';

/**
 * Factory function to create a new game
 */
export function createGame<
  TGameState extends BaseGameState,
  TMoves
>(
  definition: GameDefinition<TGameState, TMoves>,
  config: {
    players: Player[];
  }
): Game<TGameState, TMoves> {
  return new Game(definition, config.players);
}

/**
 * Helper to define a game with type inference
 */
export function defineGame<
  TGameState extends BaseGameState,
  TMoves
>(
  definition: GameDefinition<TGameState, TMoves>
): GameDefinition<TGameState, TMoves> {
  return definition;
}
