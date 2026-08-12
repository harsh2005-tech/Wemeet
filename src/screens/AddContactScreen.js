import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, ActivityIndicator, Alert,
} from 'react-native';

const SERVER_URL = 'http://10.250.86.212:3000'; // emulator ke liye

const AddContactScreen = ({ navigation, route }) => {
  const { userId, userName } = route.params;
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  const handleSearch = async () => {
    if (phone.length < 10) {
      setError('Sahi phone number daalo');
      return;
    }
    setError('');
    setResult(null);
    setAdded(false);
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/users/phone/${phone}`);
      const data = await res.json();
      if (!data || !data.userId) {
        setError('Koi user nahi mila is number pe');
      } else if (data.userId === userId) {
        setError('Yeh apna hi number hai!');
      } else {
        setResult(data);
      }
    } catch (e) {
      setError('Server se connect nahi ho pa raha: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async () => {
    setAdding(true);
    try {
      const res = await fetch(`${SERVER_URL}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, contactUserId: result.userId }),
      });
      const data = await res.json();
      if (data.success) {
        setAdded(true);
        Alert.alert('✅ Contact add ho gaya!', `${result.name} ab tumhare contacts mein hai`);
      }
    } catch (e) {
      Alert.alert('Error', 'Contact add nahi ho pa raha');
    } finally {
      setAdding(false);
    }
  };

  const handleStartChat = () => {
    navigation.navigate('Chat', {
      userId,
      userName,
      targetUserId: result.userId,
      targetUserName: result.name,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contact Add Karo</Text>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Phone Number</Text>

        <View style={styles.inputRow}>
          <Text style={styles.countryCode}>🇮🇳 +91</Text>
          <TextInput
            style={styles.input}
            placeholder="98765 43210"
            placeholderTextColor="#999"
            value={phone}
            onChangeText={(t) => {
              setPhone(t.replace(/[^0-9]/g, ''));
              setError('');
              setResult(null);
              setAdded(false);
            }}
            keyboardType="phone-pad"
            maxLength={10}
          />
          <TouchableOpacity
            style={[styles.searchBtn, phone.length < 10 && styles.searchBtnDisabled]}
            onPress={handleSearch}
            disabled={phone.length < 10 || loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.searchBtnText}>Search</Text>
            )}
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {result && (
          <View style={styles.resultCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{result.name[0].toUpperCase()}</Text>
            </View>
            <View style={styles.resultInfo}>
              <Text style={styles.resultName}>{result.name}</Text>
              {result.bio ? <Text style={styles.resultBio}>{result.bio}</Text> : null}
              <Text style={styles.resultPhone}>+91 {phone}</Text>
            </View>
            <View style={styles.btnGroup}>
              {!added ? (
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={handleAddContact}
                  disabled={adding}
                >
                  {adding ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.addBtnText}>+ Add</Text>
                  )}
                </TouchableOpacity>
              ) : (
                <View style={styles.addedBadge}>
                  <Text style={styles.addedText}>✓ Added</Text>
                </View>
              )}
              <TouchableOpacity style={styles.chatBtn} onPress={handleStartChat}>
                <Text style={styles.chatBtnText}>💬</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {!result && !error && (
          <View style={styles.infoBox}>
            <Text style={styles.infoEmoji}>📱</Text>
            <Text style={styles.infoText}>
              Dusre user ka phone number daalo jo WeMeet use karta ho
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#6C63FF',
  },
  back: { fontSize: 24, color: '#fff', fontWeight: '700' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  content: { padding: 20 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 12,
    elevation: 2,
    marginBottom: 12,
  },
  countryCode: { fontSize: 15, color: '#1A1A2E', marginRight: 8, fontWeight: '500' },
  input: { flex: 1, height: 52, fontSize: 16, color: '#1A1A2E' },
  searchBtn: { backgroundColor: '#6C63FF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  searchBtnDisabled: { opacity: 0.5 },
  searchBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  error: { color: '#EF4444', fontSize: 14, marginBottom: 12, paddingLeft: 4 },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#6C63FF',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EEF0FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 22, fontWeight: '700', color: '#6C63FF' },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 17, fontWeight: '700', color: '#1A1A2E' },
  resultBio: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  resultPhone: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  btnGroup: { flexDirection: 'column', gap: 8, alignItems: 'center' },
  addBtn: { backgroundColor: '#6C63FF', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  addedBadge: { backgroundColor: '#10B981', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  addedText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  chatBtn: { backgroundColor: '#EEF0FF', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 },
  chatBtnText: { fontSize: 16 },
  infoBox: { marginTop: 32, backgroundColor: '#EEF0FF', borderRadius: 14, padding: 20, alignItems: 'center' },
  infoEmoji: { fontSize: 40, marginBottom: 12 },
  infoText: { fontSize: 14, color: '#6C63FF', lineHeight: 22, textAlign: 'center' },
});

export default AddContactScreen;