import {useState, useCallback, useRef, useEffect} from 'react';
import type {BoardState, CellValue, GameStatus, Player, GameResult} from '../types';

const EMPTY_BOARD: BoardState = [
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

type WinLine = [number, number][];

const WIN_LINES: WinLine[] = [
  // Rows
  [[0, 0], [0, 1], [0, 2]],
  [[1, 0], [1, 1], [1, 2]],
  [[2, 0], [2, 1], [2, 2]],
  // Columns
  [[0, 0], [1, 0], [2, 0]],
  [[0, 1], [1, 1], [2, 1]],
  [[0, 2], [1, 2], [2, 2]],
  // Diagonals
  [[0, 0], [1, 1], [2, 2]],
  [[0, 2], [1, 1], [2, 0]],
];

function cloneBoard(board: BoardState): BoardState {
  return board.map(row => [...row]) as BoardState;
}

function checkWinner(board: BoardState): CellValue {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const va = board[a[0]][a[1]];
    const vb = board[b[0]][b[1]];
    const vc = board[c[0]][c[1]];
    if (va && va === vb && vb === vc) {
      return va;
    }
  }
  return null;
}

function getWinningLine(board: BoardState): WinLine | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const va = board[a[0]][a[1]];
    const vb = board[b[0]][b[1]];
    const vc = board[c[0]][c[1]];
    if (va && va === vb && vb === vc) {
      return line;
    }
  }
  return null;
}

function isBoardFull(board: BoardState): boolean {
  return board.every(row => row.every(cell => cell !== null));
}

export interface UseGameReturn {
  board: BoardState;
  status: GameStatus;
  winner: CellValue;
  winningLine: WinLine | null;
  currentPlayer: Player;
  duration: number;
  makeMove: (row: number, col: number) => void;
  resetGame: () => void;
  getGameResult: (playerName: string, result: 'win' | 'loss' | 'draw') => GameResult;
}

export function useGame(): UseGameReturn {
  const [board, setBoard] = useState<BoardState>(cloneBoard(EMPTY_BOARD));
  const [status, setStatus] = useState<GameStatus>('playing');
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [winner, setWinner] = useState<CellValue>(null);
  const [winningLine, setWinningLine] = useState<WinLine | null>(null);
  const [duration, setDuration] = useState(0);

  const startTimeRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer management
  const startTimer = useCallback(() => {
    if (startTimeRef.current !== null) {
      return;
    }
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      if (startTimeRef.current) {
        setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (startTimeRef.current) {
      setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const makeMove = useCallback(
    (row: number, col: number) => {
      if (status !== 'playing' || board[row][col] !== null) {
        return;
      }

      startTimer();

      const newBoard = cloneBoard(board);
      newBoard[row][col] = currentPlayer;

      // Check if current player won
      const winnerVal = checkWinner(newBoard);
      if (winnerVal) {
        stopTimer();
        setBoard(newBoard);
        setStatus('win');
        setWinner(winnerVal);
        setWinningLine(getWinningLine(newBoard));
        return;
      }

      // Check draw
      if (isBoardFull(newBoard)) {
        stopTimer();
        setBoard(newBoard);
        setStatus('draw');
        return;
      }

      // Switch turn
      setBoard(newBoard);
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
    },
    [board, status, currentPlayer, startTimer, stopTimer],
  );

  const resetGame = useCallback(() => {
    stopTimer();
    setBoard(cloneBoard(EMPTY_BOARD));
    setStatus('playing');
    setCurrentPlayer('X');
    setWinner(null);
    setWinningLine(null);
    setDuration(0);
    startTimeRef.current = null;
  }, [stopTimer]);

  const getGameResult = useCallback(
    (playerName: string, result: 'win' | 'loss' | 'draw'): GameResult => ({
      playerName,
      result,
      duration,
      timestamp: Date.now(),
    }),
    [duration],
  );

  return {
    board,
    status,
    winner,
    winningLine,
    currentPlayer,
    duration,
    makeMove,
    resetGame,
    getGameResult,
  };
}
