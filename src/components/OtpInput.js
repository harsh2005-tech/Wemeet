import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { colors, radius, fontSize, fontWeight, spacing } from '../theme';

const OtpInput = ({ length = 6, onComplete, onChange }) => {
  const [otp, setOtp] = useState(Array(length).fill(''));
  const inputs = useRef([]);

  const handleChange = (text, index) => {
    const val = text.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);
    if (onChange) onChange(newOtp.join(''));
    if (val && index < length - 1) inputs.current[index + 1]?.focus();
    if (newOtp.every((d) => d !== '') && onComplete) onComplete(newOtp.join(''));
  };

  const handleKeyPress = ({ nativeEvent }, index) => {
    if (nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.row}>
      {otp.map((digit, idx) => (
        <TextInput
          key={idx}
          ref={(ref) => (inputs.current[idx] = ref)}
          style={[styles.box, digit ? styles.boxFilled : null]}
          value={digit}
          onChangeText={(text) => handleChange(text, idx)}
          onKeyPress={(e) => handleKeyPress(e, idx)}
          keyboardType="number-pad"
          maxLength={1}
          textAlign="center"
          selectTextOnFocus
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  box: { flex: 1, aspectRatio: 1, maxWidth: 52, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.card, fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.text },
  boxFilled: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
});

export default OtpInput;