import {
  BaseGameState,
  GameDefinition,
  MoveContext,
  Player,
} from './types';

/**
 * Game instance - the runtime representation of a game
 */
export class Game<TGameState extends BaseGameState, TMoves> {
  private state: TGameState;
  private moveHistory: Array<{
    move: keyof TMoves;
    payload: unknown;
    context: MoveContext;
    stateAfter: TGameState;
  }> = [];
  private moveCount = 0;

  constructor(
    private definition: GameDefinition<TGameState, TMoves>,
    players: Player[]
  ) {
    // Initialize game state
    this.state = typeof definition.initialState === 'function'
      ? definition.initialState(players)
      : { ...definition.initialState, players };
    
    // Ensure required fields
    this.state.players = players;
    this.state.gameStatus = 'waiting';
    this.state.turnNumber = 1;
    
    // Set first player if not specified
    if (!this.state.currentTurn && players.length > 0) {
      this.state.currentTurn = players[0]!.id;
    }
  }

  /**
   * Execute a move in the game
   */
  public makeMove<TPayload extends TMoves[keyof TMoves]>(
    moveName: keyof TMoves,
    payload: TPayload,
    playerId: string
  ): TGameState {
    // Validate player can make move
    if (this.state.gameStatus !== 'active') {
      throw new Error(`Cannot make move: game is ${this.state.gameStatus}`);
    }

    if (this.state.currentTurn !== playerId) {
      throw new Error(`Not player ${playerId}'s turn`);
    }

    const moveHandler = this.definition.moves[moveName];
    if (!moveHandler) {
      throw new Error(`Invalid move: ${String(moveName)}`);
    }

    // Create move context
    const context: MoveContext = {
      playerId,
      turnNumber: this.state.turnNumber,
      timestamp: new Date(),
      moveNumber: this.moveCount + 1,
    };

    // Validate move if validator exists
    const validator = this.definition.validators?.[moveName];
    if (validator) {
      const validation = validator(this.state, payload, context);
      if (typeof validation === 'string' || validation === false) {
        throw new Error(`Invalid move: ${validation === false ? 'validation failed' : validation}`);
      }
    }

    // Execute move
    const newState = moveHandler(this.state, payload, context);
    
    // Ensure state hasn't been mutated
    if (newState === this.state) {
      throw new Error('Move handler must return a new state object');
    }

    // Record move
    this.moveHistory.push({
      move: moveName,
      payload,
      context,
      stateAfter: newState,
    });

    // Update state
    const oldState = this.state;
    this.state = newState;
    this.moveCount++;

    // Call hooks
    this.definition.hooks?.onMove?.(newState, { moveName, payload }, context);
    this.definition.hooks?.onStateChange?.(oldState, newState);

    return this.getPublicState();
  }

  /**
   * Get the current game state (filtered for public view)
   */
  public getPublicState(): TGameState {
    // Apply visibility filtering if defined
    if (this.definition.visibility) {
      // For now, return full state
      // In a real implementation, you'd filter based on player
      return this.state;
    }
    return this.state;
  }

  /**
   * Get state visible to a specific player
   */
  public getStateForPlayer(playerId: string): Partial<TGameState> {
    if (this.definition.visibility) {
      return this.definition.visibility.visibleToPlayer(this.state, playerId);
    }
    return this.state;
  }

  /**
   * Start the game
   */
  public start(): void {
    this.state.gameStatus = 'active';
    this.definition.hooks?.onGameStart?.(this.state);
  }

  /**
   * End the game
   */
  public end(winner?: string): void {
    this.state.gameStatus = 'completed';
    this.state.winner = winner;
    this.definition.hooks?.onGameEnd?.(this.state, winner);
  }

  /**
   * Get move history
   */
  public getHistory() {
    return [...this.moveHistory];
  }
}
