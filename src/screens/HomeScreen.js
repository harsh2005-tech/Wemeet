import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { colors, spacing, fontSize, fontWeight } from '../theme';

const HomeScreen = () => (
  <SafeAreaView style={styles.safe}>
    <View style={styles.center}>
      <Text style={styles.emoji}>🎉</Text>
      <Text style={styles.title}>Welcome home!</Text>
      <Text style={styles.sub}>Login successful. Ab apni app banana shuru karo 🚀</Text>
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emoji: { fontSize: 72, marginBottom: spacing.lg },
  title: { fontSize: fontSize.xxl, fontWeight: fontWeight.bold, color: colors.text, marginBottom: spacing.sm },
  sub: { fontSize: fontSize.md, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});

export default HomeScreen;