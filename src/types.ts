export type CellValue = 'X' | 'O' | null;

export type BoardState = [
  [CellValue, CellValue, CellValue],
  [CellValue, CellValue, CellValue],
  [CellValue, CellValue, CellValue],
];

export type GameStatus = 'playing' | 'win' | 'draw';

export type Player = 'X' | 'O';

export interface GameResult {
  playerName: string;
  result: 'win' | 'loss' | 'draw';
  duration: number; 
  timestamp: number; 
}

export interface LeaderboardEntry {
  playerName: string;
  totalWins: number;
  totalLosses: number;
  totalDraws: number;
  winLossRatio: number;
  bestWinStreak: number;
  bestStreakDuration: number;
  totalGames: number;
}

export type Screen = 'game' | 'leaderboard';
