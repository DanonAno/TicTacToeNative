import type {GameResult} from '../types';

const API_URL = 'https://api.example.com/game-results';

export async function sendGameResult(result: GameResult): Promise<void> {
  console.log('[API] Sending game result to server:', JSON.stringify(result));

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(result),
    });
    console.log('[API] Server response status:', response.status);
  } catch (error) {
    console.log('[API] Request failed (no real server). Payload was:', result);
  }
}


export async function fetchLeaderboard(): Promise<GameResult[]> {
  console.log('[API] Fetching leaderboard from server...');

  try {
    const response = await fetch(`${API_URL}/leaderboard`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
    console.log('[API] Leaderboard response status:', response.status);
    return await response.json();
  } catch (error) {
    console.log('[API] Leaderboard fetch failed (no real server).');
    return [];
  }
}
