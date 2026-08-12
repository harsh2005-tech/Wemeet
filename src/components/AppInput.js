import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, radius, fontSize, fontWeight, spacing } from '../theme';

const AppInput = ({ label, placeholder, value, onChangeText, error, prefix, keyboardType = 'default', maxLength, multiline = false, numberOfLines = 1, style, ...rest }) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputContainer, focused && styles.focused, error && styles.errored, multiline && styles.multilineContainer]}>
        {prefix ? <View style={styles.prefix}>{prefix}</View> : null}
        <TextInput
          style={[styles.input, multiline && styles.multilineInput]}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  label: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.text, marginBottom: spacing.xs },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.card, paddingHorizontal: spacing.md },
  focused: { borderColor: colors.primary },
  errored: { borderColor: colors.error },
  multilineContainer: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  prefix: { marginRight: spacing.sm },
  input: { flex: 1, height: 48, fontSize: fontSize.md, color: colors.text },
  multilineInput: { height: undefined, minHeight: 80, textAlignVertical: 'top' },
  errorText: { marginTop: spacing.xs, fontSize: fontSize.xs, color: colors.error },
});

export default AppInput;