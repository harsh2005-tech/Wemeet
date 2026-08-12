import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  KeyboardAvoidingView, Platform, TouchableOpacity,
  Image, Alert,
} from 'react-native';
import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import { colors, spacing, fontSize, fontWeight } from '../theme';

const SERVER_URL = 'http://10.250.86.212:3000';
const MAX_BIO = 150;

const ProfileSetupScreen = ({ navigation, route }) => {
  const { phone, userId: existingUserId, isEditing = false } = route.params ?? {};

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [errors, setErrors] = useState({});

  // Edit mode mein existing data fetch karo
  useEffect(() => {
    if (isEditing && existingUserId) {
      fetchProfile();
    }
  }, []);

  const fetchProfile = async () => {
    setFetching(true);
    try {
      const res = await fetch(`${SERVER_URL}/users/${existingUserId}`);
      const data = await res.json();
      if (data) {
        setName(data.name || '');
        setBio(data.bio || '');
        setAvatar(data.avatar || '');
      }
    } catch (e) {
      console.log('Fetch profile error:', e.message);
    } finally {
      setFetching(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Apna naam toh daalo!';
    else if (name.trim().length < 2) errs.name = 'Naam thoda lamba chahiye';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const cleanPhone = phone?.replace('+91', '').replace(/\s/g, '') || 'unknown';
      const userId = existingUserId || 'user_' + cleanPhone;

      const response = await fetch(`${SERVER_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          name: name.trim(),
          phone: cleanPhone,
          bio: bio.trim(),
          avatar,
        }),
      });

      const data = await response.json();

      if (data.success) {
        if (isEditing) {
          Alert.alert('✓ Done!', 'Profile update ho gayi!', [
            { text: 'OK', onPress: () => navigation.goBack() }
          ]);
        } else {
          navigation.replace('ChatList', {
            userId,
            userName: name.trim(),
            phone: cleanPhone,
          });
        }
      } else {
        setErrors({ general: 'Save nahi hua: ' + data.error });
      }
    } catch (e) {
      console.log('Fetch error:', e.message);
      setErrors({ general: 'Server se connect nahi ho pa raha.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    const cleanPhone = phone?.replace('+91', '').replace(/\s/g, '') || 'guest';
    navigation.replace('ChatList', {
      userId: 'user_' + cleanPhone,
      userName: 'Guest',
      phone: cleanPhone,
    });
  };

  // Avatar initials
  const getInitials = () => {
    if (!name.trim()) return '👤';
    return name.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  };

  if (fetching) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Profile load ho rahi hai...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            {isEditing ? (
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.backBtn}>← Back</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}
            {!isEditing && (
              <TouchableOpacity onPress={handleSkip}>
                <Text style={styles.skipText}>Skip →</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarCircle}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatarImage} />
              ) : (
                <Text style={name.trim() ? styles.avatarInitials : styles.avatarEmoji}>
                  {getInitials()}
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.changePhotoBtn}
              onPress={() => Alert.alert('Coming Soon', 'Photo upload jaldi aayega!')}
            >
              <Text style={styles.changePhoto}>📷  Photo change karo</Text>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.content}>
            <Text style={styles.title}>
              {isEditing ? 'Profile Edit Karo' : 'Profile Banao'}
            </Text>
            <Text style={styles.subtitle}>
              {isEditing ? 'Apni info update karo' : 'Log tumhe yahan se jaanenge'}
            </Text>

            <AppInput
              label="Naam *"
              placeholder="Jaise: Rahul Sharma"
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              error={errors.name}
              maxLength={50}
              autoCapitalize="words"
            />

            <View style={styles.bioWrapper}>
              <AppInput
                label="Bio (optional)"
                placeholder="Apne baare mein kuch batao..."
                value={bio}
                onChangeText={(t) => { if (t.length <= MAX_BIO) setBio(t); }}
                multiline
                numberOfLines={4}
              />
              <Text style={styles.charCount}>{bio.length}/{MAX_BIO}</Text>
            </View>

            {/* Phone display (read only) */}
            {phone || existingUserId ? (
              <View style={styles.phoneRow}>
                <Text style={styles.phoneLabel}>📱  Phone</Text>
                <Text style={styles.phoneValue}>
                  {phone || existingUserId?.replace('user_', '+91 ')}
                </Text>
              </View>
            ) : null}

            {errors.general ? (
              <Text style={styles.errorText}>{errors.general}</Text>
            ) : null}

            <AppButton
              title={isEditing ? '✓ Update Karo' : 'Profile Save Karo ✓'}
              onPress={handleSave}
              loading={loading}
              disabled={!name.trim()}
              style={styles.btn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: fontSize.md, color: colors.textSecondary },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },

  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: spacing.md, marginBottom: spacing.sm,
  },
  backBtn: { fontSize: fontSize.md, color: colors.primary, fontWeight: fontWeight.semibold },
  skipText: { fontSize: fontSize.sm, color: colors.primary, fontWeight: fontWeight.medium },

  avatarSection: { alignItems: 'center', marginBottom: spacing.xl },
  avatarCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 2, borderColor: colors.primary,
    overflow: 'hidden',
  },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  avatarEmoji: { fontSize: 44 },
  avatarInitials: {
    fontSize: 36, fontWeight: fontWeight.bold,
    color: colors.primary,
  },
  changePhotoBtn: {
    paddingVertical: 6, paddingHorizontal: 12,
    borderRadius: 20, backgroundColor: colors.primaryLight,
  },
  changePhoto: { fontSize: fontSize.sm, color: colors.primary, fontWeight: fontWeight.semibold },

  content: { flex: 1 },
  title: {
    fontSize: fontSize.xxl, fontWeight: fontWeight.bold,
    color: colors.text, marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md, color: colors.textSecondary,
    marginBottom: spacing.xl,
  },

  bioWrapper: { position: 'relative' },
  charCount: {
    textAlign: 'right', fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: -spacing.sm, marginBottom: spacing.md,
  },

  phoneRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 12, padding: spacing.md,
    marginBottom: spacing.lg,
  },
  phoneLabel: {
    fontSize: fontSize.sm, color: colors.textSecondary,
    fontWeight: fontWeight.medium, marginRight: spacing.sm,
  },
  phoneValue: {
    fontSize: fontSize.md, color: colors.text,
    fontWeight: fontWeight.semibold,
  },

  errorText: {
    fontSize: fontSize.sm, color: colors.error,
    marginBottom: spacing.md, textAlign: 'center',
  },
  btn: { marginTop: spacing.md },
});

export default ProfileSetupScreen;