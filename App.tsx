/**
 * Tic Tac Toe - React Native App
 *
 * @format
 */

import React, {useState} from 'react';
import {StatusBar, StyleSheet, View, useColorScheme} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {GameScreen} from './src/screens/GameScreen';
import {LeaderboardScreen} from './src/screens/LeaderboardScreen';
import type {Screen} from './src/types';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const insets = useSafeAreaInsets();
  const isDark = useColorScheme() === 'dark';
  const [currentScreen, setCurrentScreen] = useState<Screen>('game');

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          backgroundColor: isDark ? '#121218' : '#F5F5FA',
        },
      ]}>
      {currentScreen === 'game' ? (
        <GameScreen onNavigateToLeaderboard={() => setCurrentScreen('leaderboard')} />
      ) : (
        <LeaderboardScreen onNavigateToGame={() => setCurrentScreen('game')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
