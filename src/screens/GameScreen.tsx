import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  useColorScheme,
  TextInput,
  Alert,
} from 'react-native';
import {Board} from '../components/Board';
import {useGame} from '../hooks/useGame';
import {sendGameResult} from '../services/api';
import {saveGameResult} from '../specs/NativeGameStorage';
import type {CellValue} from '../types';

interface GameScreenProps {
  onNavigateToLeaderboard: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

export function GameScreen({onNavigateToLeaderboard}: GameScreenProps) {
  const isDark = useColorScheme() === 'dark';
  const game = useGame();
  const [playerX, setPlayerX] = useState('Player 1');
  const [playerO, setPlayerO] = useState('Player 2');
  const [showNameInput, setShowNameInput] = useState(true);
  const [resultSaved, setResultSaved] = useState(false);

  const isGameOver = game.status !== 'playing';
  const showResult = isGameOver && !resultSaved;

  const getPlayerName = (mark: CellValue): string => {
    return mark === 'X' ? playerX : playerO;
  };

  const getResultMessage = (): string => {
    if (game.status === 'draw') {
      return 'Draw!';
    }
    if (game.winner) {
      return `${getPlayerName(game.winner)} Wins!`;
    }
    return '';
  };

  const getResultEmoji = (): string => {
    if (game.status === 'draw') {
      return '🤝';
    }
    return '🏆';
  };

  const handleSaveResult = useCallback(async () => {
    const winnerName = game.winner ? getPlayerName(game.winner) : null;
    const loserMark = game.winner === 'X' ? 'O' : 'X';
    const loserName = getPlayerName(loserMark);

    if (game.status === 'draw') {
      const resultX = game.getGameResult(playerX, 'draw');
      const resultO = game.getGameResult(playerO, 'draw');
      sendGameResult(resultX);
      sendGameResult(resultO);
      try {
        await saveGameResult(playerX, 'draw', resultX.duration);
        await saveGameResult(playerO, 'draw', resultO.duration);
      } catch (e) {
        console.log('Native save error (expected if module not linked):', e);
      }
    } else if (winnerName) {
      const winResult = game.getGameResult(winnerName, 'win');
      const loseResult = game.getGameResult(loserName, 'loss');
      sendGameResult(winResult);
      sendGameResult(loseResult);
      try {
        await saveGameResult(winnerName, 'win', winResult.duration);
        await saveGameResult(loserName, 'loss', loseResult.duration);
      } catch (e) {
        console.log('Native save error (expected if module not linked):', e);
      }
    }

    setResultSaved(true);
  }, [game, playerX, playerO]);

  const handlePlayAgain = useCallback(() => {
    game.resetGame();
    setResultSaved(false);
  }, [game]);

  const handleStartGame = useCallback(() => {
    if (playerX.trim().length === 0 || playerO.trim().length === 0) {
      Alert.alert('Error', 'Please enter both player names');
      return;
    }
    if (playerX.trim() === playerO.trim()) {
      Alert.alert('Error', 'Player names must be different');
      return;
    }
    setShowNameInput(false);
  }, [playerX, playerO]);

  const colors = isDark
    ? {bg: '#121218', text: '#FFFFFF', subtext: '#A0A0B0', card: '#1E1E2E'}
    : {bg: '#F5F5FA', text: '#1A1A2E', subtext: '#666680', card: '#FFFFFF'};

  if (showNameInput) {
    return (
      <View style={[styles.container, {backgroundColor: colors.bg}]}>
        <Text style={[styles.title, {color: colors.text}]}>Tic Tac Toe</Text>
        <Text style={[styles.subtitle, {color: colors.subtext}]}>
          Enter player names
        </Text>

        <View style={styles.nameFieldGroup}>
          <Text style={[styles.nameFieldLabel, {color: '#2196F3'}]}>
            Player X
          </Text>
          <View
            style={[
              styles.nameInputContainer,
              {backgroundColor: colors.card},
            ]}>
            <TextInput
              style={[styles.nameInput, {color: colors.text}]}
              value={playerX}
              onChangeText={setPlayerX}
              placeholder="Player 1"
              placeholderTextColor={colors.subtext}
              autoFocus
              maxLength={20}
            />
          </View>
        </View>

        <View style={styles.nameFieldGroup}>
          <Text style={[styles.nameFieldLabel, {color: '#F44336'}]}>
            Player O
          </Text>
          <View
            style={[
              styles.nameInputContainer,
              {backgroundColor: colors.card},
            ]}>
            <TextInput
              style={[styles.nameInput, {color: colors.text}]}
              value={playerO}
              onChangeText={setPlayerO}
              placeholder="Player 2"
              placeholderTextColor={colors.subtext}
              maxLength={20}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleStartGame}>
          <Text style={styles.primaryButtonText}>Start Game</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.secondaryButton, {borderColor: colors.subtext}]}
          onPress={onNavigateToLeaderboard}>
          <Text style={[styles.secondaryButtonText, {color: colors.text}]}>
            View Leaderboard
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: colors.bg}]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, {color: colors.text}]}>Tic Tac Toe</Text>
        <Text style={[styles.playerInfo, {color: colors.subtext}]}>
          <Text style={{color: '#2196F3'}}>{playerX} (X)</Text>
          {'  vs  '}
          <Text style={{color: '#F44336'}}>{playerO} (O)</Text>
        </Text>
      </View>

      {/* Status bar */}
      <View style={styles.statusBar}>
        <View style={[styles.statusItem, {backgroundColor: colors.card}]}>
          <Text style={[styles.statusLabel, {color: colors.subtext}]}>
            Turn
          </Text>
          <Text
            style={[
              styles.statusValue,
              {
                color: isGameOver
                  ? colors.text
                  : game.currentPlayer === 'X'
                    ? '#2196F3'
                    : '#F44336',
              },
            ]}>
            {isGameOver
              ? 'Game Over'
              : `${getPlayerName(game.currentPlayer)} (${game.currentPlayer})`}
          </Text>
        </View>
        <View style={[styles.statusItem, {backgroundColor: colors.card}]}>
          <Text style={[styles.statusLabel, {color: colors.subtext}]}>
            Time
          </Text>
          <Text style={[styles.statusValue, {color: colors.text}]}>
            {formatDuration(game.duration)}
          </Text>
        </View>
      </View>

      {/* Board */}
      <Board
        board={game.board}
        winningLine={game.winningLine}
        disabled={isGameOver}
        isDark={isDark ?? false}
        onCellPress={game.makeMove}
      />

      {/* Result Modal */}
      <Modal visible={showResult} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: colors.card}]}>
            <Text style={styles.resultEmoji}>{getResultEmoji()}</Text>
            <Text style={[styles.resultTitle, {color: colors.text}]}>
              {getResultMessage()}
            </Text>
            <Text style={[styles.resultDuration, {color: colors.subtext}]}>
              Time: {formatDuration(game.duration)}
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleSaveResult}>
              <Text style={styles.primaryButtonText}>Save Result</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Bottom buttons (shown after saving) */}
      {resultSaved && (
        <View style={styles.bottomButtons}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handlePlayAgain}>
            <Text style={styles.primaryButtonText}>Play Again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.secondaryButton, {borderColor: colors.subtext}]}
            onPress={onNavigateToLeaderboard}>
            <Text style={[styles.secondaryButtonText, {color: colors.text}]}>
              Leaderboard
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
    marginBottom: 24,
  },
  playerInfo: {
    fontSize: 14,
    marginTop: 4,
  },
  nameFieldGroup: {
    width: '80%',
    marginBottom: 16,
  },
  nameFieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
    marginLeft: 4,
  },
  statusBar: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statusItem: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 120,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  nameInputContainer: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  nameInput: {
    fontSize: 18,
    textAlign: 'center',
    paddingVertical: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: 280,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  resultEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
  },
  resultDuration: {
    fontSize: 16,
    marginBottom: 24,
  },
  bottomButtons: {
    marginTop: 24,
    gap: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    minWidth: 200,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  secondaryButton: {
    borderWidth: 1.5,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    minWidth: 200,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
});
