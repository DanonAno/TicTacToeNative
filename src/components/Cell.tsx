import React, {useRef, useEffect} from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  type ViewStyle,
} from 'react-native';
import type {CellValue} from '../types';

interface CellProps {
  value: CellValue;
  onPress: () => void;
  disabled: boolean;
  isWinning: boolean;
  isDark: boolean;
}

export function Cell({value, onPress, disabled, isWinning, isDark}: CellProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (value) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 140,
        useNativeDriver: true,
      }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [value, scaleAnim]);

  useEffect(() => {
    if (isWinning) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bgAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
          Animated.timing(bgAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: false,
          }),
        ]),
      ).start();
    } else {
      bgAnim.setValue(0);
    }
  }, [isWinning, bgAnim]);

  const winBgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: isDark
      ? ['rgba(255,255,255,0.05)', 'rgba(76,175,80,0.3)']
      : ['rgba(0,0,0,0.02)', 'rgba(76,175,80,0.2)'],
  });

  const cellBg: Animated.WithAnimatedValue<ViewStyle> = {
    backgroundColor: isWinning
      ? winBgColor
      : isDark
        ? 'rgba(255,255,255,0.05)'
        : 'rgba(0,0,0,0.02)',
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || value !== null}
      activeOpacity={0.6}>
      <Animated.View style={[styles.cell, cellBg]}>
        {value && (
          <Animated.Text
            style={[
              styles.cellText,
              value === 'X' ? styles.xText : styles.oText,
              {transform: [{scale: scaleAnim}]},
            ]}>
            {value}
          </Animated.Text>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cell: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    margin: 4,
  },
  cellText: {
    fontSize: 44,
    fontWeight: '800',
  },
  xText: {
    color: '#2196F3',
  },
  oText: {
    color: '#F44336',
  },
});
