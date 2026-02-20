# Turn-Based Game Framework ??

A strongly-typed TypeScript framework for building turn-based board games with an elegant, type-safe API.

## Features

- ?? **Type-Safe State Machine** - Leverage TypeScript's type system for game logic
- ?? **Hidden Information** - Built-in support for secret player information
- ?? **Immutable State Updates** - Predictable state changes
- ?? **Multiplayer Ready** - Framework-agnostic core works with any transport
- ?? **Extensible** - Easy to add custom game rules and mechanics

## Installation

```bash
npm install turn-based-game-framework

import { createGame, defineGame, GameState } from 'turn-based-game-framework';

// Define your game
const ticTacToe = defineGame({
  initialState: {
    board: Array(9).fill(null),
    currentPlayer: 'X',
    winner: null
  },
  
  moves: {
    placeMark: (state, { position }) => {
      if (state.board[position] || state.winner) return state;
      
      const newBoard = [...state.board];
      newBoard[position] = state.currentPlayer;
      
      return {
        ...state,
        board: newBoard,
        currentPlayer: state.currentPlayer === 'X' ? 'O' : 'X',
        winner: checkWinner(newBoard)
      };
    }
  }
});

// Create a game instance
const game = createGame(ticTacToe, { players: ['player1', 'player2'] });

# Create src/core/types.ts
@'
/**
 * Core type definitions for the turn-based game framework
 */

/**
 * Represents a player in the game
 */
export type Player = {
  id: string;
  name: string;
  metadata?: Record<string, unknown>;
};

/**
 * Base game state that all games must extend
 */
export type BaseGameState = {
  players: Player[];
  currentTurn: string; // Player ID
  turnNumber: number;
  gameStatus: 'waiting' | 'active' | 'paused' | 'completed';
  winner?: string | null; // Player ID or null for draw
};

/**
 * Move context provides additional information about the move
 */
export type MoveContext = {
  playerId: string;
  turnNumber: number;
  timestamp: Date;
  moveNumber: number;
};

/**
 * Game definition interface - the core of the framework
 */
export interface GameDefinition<TGameState extends BaseGameState, TMoves> {
  // Initial state creator
  initialState: TGameState | ((players: Player[]) => TGameState);
  
  // Available moves with their handlers
  moves: {
    [K in keyof TMoves]: MoveHandler<TGameState, TMoves[K]>;
  };
  
  // Validation functions
  validators?: {
    [K in keyof TMoves]?: MoveValidator<TGameState, TMoves[K]>;
  };
  
  // Game flow hooks
  hooks?: GameHooks<TGameState>;
  
  // Information visibility (for hidden information games)
  visibility?: GameVisibility<TGameState>;
}

/**
 * Move handler function type
 */
export type MoveHandler<TGameState, TPayload> = (
  state: TGameState,
  payload: TPayload,
  context: MoveContext
) => TGameState;

/**
 * Move validator function type
 */
export type MoveValidator<TGameState, TPayload> = (
  state: TGameState,
  payload: TPayload,
  context: MoveContext
) => boolean | string; // Return true or error message

/**
 * Game hooks for lifecycle events
 */
export type GameHooks<TGameState> = {
  onGameStart?: (state: TGameState) => void;
  onGameEnd?: (state: TGameState, winner?: string) => void;
  onTurnStart?: (state: TGameState, playerId: string) => void;
  onTurnEnd?: (state: TGameState, playerId: string) => void;
  onMove?: (state: TGameState, move: unknown, context: MoveContext) => void;
  onStateChange?: (oldState: TGameState, newState: TGameState) => void;
};

/**
 * Visibility configuration for hidden information
 */
export type GameVisibility<TGameState> = {
  // Which parts of the state are visible to each player
  visibleToPlayer: (state: TGameState, playerId: string) => Partial<TGameState>;
  
  // What information is revealed when a move is made
  revealedByMove?: {
    [K in keyof TGameState]?: (state: TGameState, move: unknown) => boolean;
  };
};
