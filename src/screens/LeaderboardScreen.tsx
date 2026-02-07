import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import {getLeaderboard} from '../specs/NativeGameStorage';
import type {LeaderboardEntry} from '../types';

interface LeaderboardScreenProps {
  onNavigateToGame: () => void;
}

function formatStreakDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) {
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  const hours = Math.floor(mins / 60);
  const remainMins = mins % 60;
  return `${hours}h ${remainMins}m`;
}

function getRankBadge(index: number): string {
  switch (index) {
    case 0:
      return '1st';
    case 1:
      return '2nd';
    case 2:
      return '3rd';
    default:
      return `${index + 1}th`;
  }
}

export function LeaderboardScreen({onNavigateToGame}: LeaderboardScreenProps) {
  const isDark = useColorScheme() === 'dark';
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const colors = isDark
    ? {bg: '#121218', text: '#FFFFFF', subtext: '#A0A0B0', card: '#1E1E2E'}
    : {bg: '#F5F5FA', text: '#1A1A2E', subtext: '#666680', card: '#FFFFFF'};

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getLeaderboard();
      setEntries(data);
    } catch (e) {
      console.log('Failed to load leaderboard:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  const renderEntry = ({
    item,
    index,
  }: {
    item: LeaderboardEntry;
    index: number;
  }) => {
    const winRate =
      item.totalGames > 0
        ? Math.round((item.totalWins / item.totalGames) * 100)
        : 0;

    return (
      <View style={[styles.entryCard, {backgroundColor: colors.card}]}>
        {/* Rank & Name */}
        <View style={styles.entryHeader}>
          <View
            style={[
              styles.rankBadge,
              index === 0
                ? styles.rankGold
                : index === 1
                  ? styles.rankSilver
                  : index === 2
                    ? styles.rankBronze
                    : styles.rankDefault,
            ]}>
            <Text style={styles.rankText}>{getRankBadge(index)}</Text>
          </View>
          <Text style={[styles.playerName, {color: colors.text}]}>
            {item.playerName}
          </Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, {color: '#4CAF50'}]}>
              {item.totalWins}
            </Text>
            <Text style={[styles.statLabel, {color: colors.subtext}]}>
              Wins
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, {color: '#F44336'}]}>
              {item.totalLosses}
            </Text>
            <Text style={[styles.statLabel, {color: colors.subtext}]}>
              Losses
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, {color: '#FF9800'}]}>
              {item.totalDraws}
            </Text>
            <Text style={[styles.statLabel, {color: colors.subtext}]}>
              Draws
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, {color: '#2196F3'}]}>
              {winRate}%
            </Text>
            <Text style={[styles.statLabel, {color: colors.subtext}]}>
              Win Rate
            </Text>
          </View>
        </View>

        {/* Streak Info */}
        <View style={styles.streakRow}>
          <View
            style={[
              styles.streakBadge,
              {backgroundColor: isDark ? '#2A2A3A' : '#F0F0F8'},
            ]}>
            <Text style={[styles.streakText, {color: colors.text}]}>
              Best streak: {item.bestWinStreak} win
              {item.bestWinStreak !== 1 ? 's' : ''} in a row
            </Text>
            {item.bestStreakDuration > 0 && (
              <Text style={[styles.streakDuration, {color: colors.subtext}]}>
                over {formatStreakDuration(item.bestStreakDuration)}
              </Text>
            )}
          </View>
        </View>

        {/* Win/Loss Ratio Bar */}
        <View style={styles.ratioBarContainer}>
          <View
            style={[
              styles.ratioBarBg,
              {backgroundColor: isDark ? '#2A2A3A' : '#F0F0F8'},
            ]}>
            <View
              style={[
                styles.ratioBarFill,
                {width: `${winRate}%`, backgroundColor: '#4CAF50'},
              ]}
            />
          </View>
          <Text style={[styles.ratioText, {color: colors.subtext}]}>
            {item.totalWins}W / {item.totalLosses}L
            {item.totalGames > 0 ? ` (${winRate}%)` : ''}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, {backgroundColor: colors.bg}]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onNavigateToGame} style={styles.backButton}>
          <Text style={[styles.backButtonText, {color: '#2196F3'}]}>
            &larr; Back
          </Text>
        </TouchableOpacity>
        <Text style={[styles.title, {color: colors.text}]}>Leaderboard</Text>
        <TouchableOpacity onPress={loadLeaderboard} style={styles.refreshBtn}>
          <Text style={[styles.refreshBtnText, {color: '#2196F3'}]}>
            Refresh
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      ) : entries.length === 0 ? (
        <View style={styles.centered}>
          <Text style={[styles.emptyText, {color: colors.subtext}]}>
            No games played yet.
          </Text>
          <Text style={[styles.emptySubtext, {color: colors.subtext}]}>
            Play a game to see results here!
          </Text>
          <TouchableOpacity
            style={styles.playButton}
            onPress={onNavigateToGame}>
            <Text style={styles.playButtonText}>Play Now</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={entries}
          renderItem={renderEntry}
          keyExtractor={item => item.playerName}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  refreshBtn: {
    padding: 8,
  },
  refreshBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  playButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  entryCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rankBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 10,
  },
  rankGold: {
    backgroundColor: '#FFD700',
  },
  rankSilver: {
    backgroundColor: '#C0C0C0',
  },
  rankBronze: {
    backgroundColor: '#CD7F32',
  },
  rankDefault: {
    backgroundColor: '#E0E0E0',
  },
  rankText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1A1A2E',
  },
  playerName: {
    fontSize: 20,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  streakRow: {
    marginBottom: 12,
  },
  streakBadge: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
  },
  streakDuration: {
    fontSize: 12,
    marginTop: 2,
  },
  ratioBarContainer: {
    gap: 6,
  },
  ratioBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  ratioBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  ratioText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
