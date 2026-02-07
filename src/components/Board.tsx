import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Cell} from './Cell';
import type {BoardState} from '../types';

type WinLine = [number, number][];

interface BoardProps {
  board: BoardState;
  winningLine: WinLine | null;
  disabled: boolean;
  isDark: boolean;
  onCellPress: (row: number, col: number) => void;
}

export function Board({
  board,
  winningLine,
  disabled,
  isDark,
  onCellPress,
}: BoardProps) {
  const isWinningCell = (row: number, col: number): boolean => {
    if (!winningLine) {
      return false;
    }
    return winningLine.some(([r, c]) => r === row && c === col);
  };

  return (
    <View style={[styles.board, isDark ? styles.boardDark : styles.boardLight]}>
      {board.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((cell, colIndex) => (
            <Cell
              key={`${rowIndex}-${colIndex}`}
              value={cell}
              onPress={() => onCellPress(rowIndex, colIndex)}
              disabled={disabled}
              isWinning={isWinningCell(rowIndex, colIndex)}
              isDark={isDark}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    padding: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  boardLight: {
    backgroundColor: '#FFFFFF',
  },
  boardDark: {
    backgroundColor: '#1E1E2E',
  },
  row: {
    flexDirection: 'row',
  },
});
