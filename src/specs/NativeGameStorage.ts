import {NativeModules} from 'react-native';
import type {LeaderboardEntry} from '../types';

interface GameStorageInterface {
  saveGameResult(
    playerName: string,
    result: string,
    duration: number,
  ): Promise<void>;
  getLeaderboard(): Promise<string>;
  getPlayerStats(playerName: string): Promise<string>;
}

const {GameStorageModule} = NativeModules;

const NativeGameStorage = GameStorageModule as GameStorageInterface;


export async function saveGameResult(
  playerName: string,
  result: string,
  duration: number,
): Promise<void> {
  try {
    await NativeGameStorage.saveGameResult(playerName, result, duration);
    console.log('[NativeGameStorage] Result saved successfully');
  } catch (error) {
    console.error('[NativeGameStorage] Failed to save result:', error);
  }
}


export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const json = await NativeGameStorage.getLeaderboard();
    return JSON.parse(json) as LeaderboardEntry[];
  } catch (error) {
    console.error('[NativeGameStorage] Failed to get leaderboard:', error);
    return [];
  }
}


export async function getPlayerStats(
  playerName: string,
): Promise<LeaderboardEntry | null> {
  try {
    const json = await NativeGameStorage.getPlayerStats(playerName);
    return JSON.parse(json) as LeaderboardEntry;
  } catch (error) {
    console.error('[NativeGameStorage] Failed to get player stats:', error);
    return null;
  }
}
