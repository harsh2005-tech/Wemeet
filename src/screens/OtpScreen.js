import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import AppButton from '../components/AppButton';
import OtpInput from '../components/OtpInput';
import BackButton from '../components/BackButton';
import useTimer from '../hooks/useTimer';
import { colors, spacing, fontSize, fontWeight } from '../theme';

const OtpScreen = ({ navigation, route }) => {
  const { phone, confirmation } = route.params ?? { phone: '+91XXXXXXXXXX' };
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { seconds, isRunning, start } = useTimer(30);

  useEffect(() => { start(); }, []);

  const handleVerify = async () => {
    if (otp.length < 6) { setError('Poora 6-digit OTP daalo'); return; }
    setError('');
    setLoading(true);
    try {
      await confirmation.confirm(otp);
      navigation.navigate('ProfileSetup', { phone: phone });
    } catch (e) {
      setError('Galat OTP hai. Dobara check karo.');
      console.log(e);
    } finally {
      setLoading(false);
    }
  };
  const handleResend = async () => {
    if (isRunning) return;
    setError('');
    await new Promise((r) => setTimeout(r, 800)); // 🔌 Replace with real resend
    start();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}><BackButton onPress={() => navigation.goBack()} /></View>
          <View style={styles.illustrationArea}><Text style={styles.emoji}>🔐</Text></View>
          <View style={styles.content}>
            <Text style={styles.title}>OTP verify karo</Text>
            <Text style={styles.subtitle}>{phone} par ek 6-digit code bheja hai</Text>
            <OtpInput length={6} onComplete={(val) => setOtp(val)} onChange={(val) => { setOtp(val); if (error) setError(''); }} />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <AppButton title="Verify Karo" onPress={handleVerify} loading={loading} disabled={otp.length < 6} style={styles.btn} />
            <View style={styles.resendRow}>
              <Text style={styles.resendLabel}>Code nahi mila? </Text>
              <TouchableOpacity onPress={handleResend} disabled={isRunning}>
                <Text style={[styles.resendBtn, isRunning && styles.resendDisabled]}>
                  {isRunning ? `Resend in ${seconds}s` : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  header: { paddingTop: spacing.md, marginBottom: spacing.md },
  illustrationArea: { alignItems: 'center', paddingBottom: spacing.xl },
  emoji: { fontSize: 72 },
  content: { flex: 1 },
  title: { fontSize: fontSize.xxxl, fontWeight: fontWeight.bold, color: colors.text, marginBottom: spacing.sm },
  subtitle: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.xl, lineHeight: 22 },
  errorText: { marginTop: spacing.sm, fontSize: fontSize.sm, color: colors.error, textAlign: 'center' },
  btn: { marginTop: spacing.xl, marginBottom: spacing.md },
  resendRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  resendLabel: { fontSize: fontSize.sm, color: colors.textSecondary },
  resendBtn: { fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.primary },
  resendDisabled: { color: colors.textSecondary },
});

export default OtpScreen;
