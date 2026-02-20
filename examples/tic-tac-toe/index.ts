import { defineGame, createGame, BaseGameState, Player } from '../../src';

// Define Tic-Tac-Toe specific state
type TicTacToeState = BaseGameState & {
  board: Array<'X' | 'O' | null>;
  currentPlayer: 'X' | 'O';
  winner: 'X' | 'O' | 'draw' | null;
};

// Define available moves
type TicTacToeMoves = {
  placeMark: { position: number };
  reset: {};
};

// Helper function to check winner
function checkWinner(board: Array<'X' | 'O' | null>): 'X' | 'O' | 'draw' | null {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6] // Diagonals
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  // Check for draw
  if (board.every(cell => cell !== null)) {
    return 'draw';
  }

  return null;
}

// Create the game definition
const ticTacToe = defineGame<TicTacToeState, TicTacToeMoves>({
  initialState: (players: Player[]) => ({
    players,
    board: Array(9).fill(null),
    currentPlayer: 'X',
    winner: null,
    currentTurn: players[0]?.id || '',
    turnNumber: 1,
    gameStatus: 'waiting',
  }),

  moves: {
    placeMark: (state, payload, context) => {
      const { position } = payload;
      
      // Check if move is valid
      if (state.board[position] !== null || state.winner) {
        return state;
      }

      // Create new board
      const newBoard = [...state.board] as Array<'X' | 'O' | null>;
      newBoard[position] = state.currentPlayer;

      // Check for winner
      const winner = checkWinner(newBoard);
      
      // Determine next player
      const nextPlayer = winner ? state.currentPlayer : 
        state.currentPlayer === 'X' ? 'O' : 'X';

      return {
        ...state,
        board: newBoard,
        currentPlayer: nextPlayer,
        winner,
        currentTurn: winner ? state.currentTurn : 
          (state.players.find(p => p.id !== context.playerId)?.id || state.currentTurn),
        turnNumber: winner ? state.turnNumber : state.turnNumber + 1,
      };
    },

    reset: (state) => ({
      ...state,
      board: Array(9).fill(null),
      currentPlayer: 'X',
      winner: null,
      currentTurn: state.players[0]?.id || '',
      turnNumber: 1,
    }),
  },

  validators: {
    placeMark: (state, payload, context) => {
      if (payload.position < 0 || payload.position > 8) {
        return 'Position must be between 0 and 8';
      }
      if (state.board[payload.position] !== null) {
        return 'Position already taken';
      }
      if (state.winner) {
        return 'Game is already over';
      }
      return true;
    },
  },

  hooks: {
    onGameStart: (state) => {
      console.log('?? Game started! X goes first.');
    },
    onMove: (state, move, context) => {
      console.log(`?? Player ${context.playerId} placed a mark at position ${(move as any).payload.position}`);
    },
    onGameEnd: (state, winner) => {
      if (winner === 'draw') {
        console.log("?? Game ended in a draw!");
      } else {
        console.log(`?? Player ${winner} wins!`);
      }
    },
  },
});

// Run the example
async function runExample() {
  console.log('=== Tic-Tac-Toe Example ===\n');

  // Create players
  const players: Player[] = [
    { id: 'player1', name: 'Alice' },
    { id: 'player2', name: 'Bob' },
  ];

  // Create game instance
  const game = createGame(ticTacToe, { players });

  // Start the game
  game.start();
  console.log('');

  try {
    // Make some moves
    game.makeMove('placeMark', { position: 4 }, 'player1'); // Center
    game.makeMove('placeMark', { position: 0 }, 'player2'); // Top-left
    game.makeMove('placeMark', { position: 2 }, 'player1'); // Top-right
    game.makeMove('placeMark', { position: 6 }, 'player2'); // Bottom-left
    game.makeMove('placeMark', { position: 8 }, 'player1'); // Bottom-right (winning move)

    // Check final state
    const finalState = game.getPublicState();
    console.log('\n?? Final Board:');
    const board = finalState.board;
    for (let i = 0; i < 3; i++) {
      const row = board.slice(i * 3, i * 3 + 3)
        .map(cell => cell || ' ')
        .join(' | ');
      console.log(`  ${row}`);
      if (i < 2) console.log('  ---------');
    }
    
    console.log(`\n?? Winner: ${finalState.winner || 'None'}`);
    console.log(`?? Move History: ${game.getHistory().length} moves`);

  } catch (error) {
    console.error('? Error:', error instanceof Error ? error.message : error);
  }
}

// Uncomment to run the example
runExample();
