import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, fontSize, radius } from '../theme';

const BackButton = ({ onPress, color = colors.text }) => (
  <TouchableOpacity style={styles.btn} onPress={onPress} activeOpacity={0.7}>
    <Text style={[styles.arrow, { color }]}>←</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  btn: { width: 40, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  arrow: { fontSize: 20, lineHeight: 22 },
});

export default BackButton;