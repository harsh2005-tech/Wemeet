import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import { colors, spacing, fontSize, fontWeight } from '../theme';
import { getAuth, signInWithPhoneNumber } from '@react-native-firebase/auth';

const PhoneScreen = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

 const handleSendOtp = async () => {
    if (!phone || phone.length < 10) { setError('Sahi phone number daalo (10 digits)'); return; }
    setError('');
    setLoading(true);
    try {
      const firebaseAuth = getAuth();
      const confirmation = await signInWithPhoneNumber(firebaseAuth, `+91${phone}`);
      navigation.navigate('Otp', { phone: `+91${phone}`, confirmation });
    } catch (e) {
      setError('OTP bhejne mein problem hui. Dobara try karo.');
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.illustrationArea}><Text style={styles.emoji}>📱</Text></View>
          <View style={styles.content}>
            <Text style={styles.title}>Apna number daalo</Text>
            <Text style={styles.subtitle}>Hum aapko ek verification code bhejenge</Text>
            <AppInput
              label="Phone Number"
              placeholder="98765 43210"
              value={phone}
              onChangeText={(t) => { setPhone(t.replace(/[^0-9]/g, '')); if (error) setError(''); }}
              keyboardType="phone-pad"
              maxLength={10}
              prefix={<Text style={styles.countryCode}>🇮🇳 +91</Text>}
              error={error}
              style={styles.input}
            />
            <AppButton title="OTP Bhejo" onPress={handleSendOtp} loading={loading} disabled={phone.length < 10} style={styles.btn} />
            <Text style={styles.termsNote}>Continue karne par aap humare Terms & Privacy Policy se agree karte hain</Text>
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
  illustrationArea: { alignItems: 'center', paddingTop: spacing.xxl, paddingBottom: spacing.xl },
  emoji: { fontSize: 72 },
  content: { flex: 1 },
  title: { fontSize: fontSize.xxxl, fontWeight: fontWeight.bold, color: colors.text, marginBottom: spacing.sm },
  subtitle: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.xl, lineHeight: 22 },
  input: { marginBottom: spacing.lg },
  btn: { marginBottom: spacing.md },
  countryCode: { fontSize: fontSize.md, color: colors.text, fontWeight: fontWeight.medium },
  termsNote: { fontSize: fontSize.xs, color: colors.textSecondary, textAlign: 'center', lineHeight: 18, paddingHorizontal: spacing.md },
});

export default PhoneScreen;