import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  TextInput, StyleSheet, SafeAreaView,
} from 'react-native';
import socketService from '../services/socketService';

const CreateGroupScreen = ({ navigation, route }) => {
  const { userId, userName } = route.params;
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [groupName, setGroupName] = useState('');

  useEffect(() => {
    socketService.onUsersOnline((users) => {
      setOnlineUsers(users.filter((u) => u.userId !== userId));
    });
  }, []);

  const toggleSelect = (user) => {
    setSelected((prev) =>
      prev.find((u) => u.userId === user.userId)
        ? prev.filter((u) => u.userId !== user.userId)
        : [...prev, user]
    );
  };

  const handleCreate = () => {
    if (!groupName.trim() || selected.length === 0) return;
    const memberIds = [...selected.map((u) => u.userId), userId];
    socketService.createGroup(groupName.trim(), memberIds, ({ groupId }) => {
      navigation.replace('GroupChat', { userId, userName, groupId, groupName: groupName.trim() });
    });
  };

  const renderUser = ({ item }) => {
    const isSelected = selected.find((u) => u.userId === item.userId);
    return (
      <TouchableOpacity
        style={[styles.userItem, isSelected && styles.userItemSelected]}
        onPress={() => toggleSelect(item)}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.userName}>{item.name}</Text>
        <View style={[styles.check, isSelected && styles.checkSelected]}>
          {isSelected && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>New Group</Text>
        <TouchableOpacity
          style={[styles.createBtn, (!groupName.trim() || selected.length === 0) && styles.createBtnDisabled]}
          onPress={handleCreate}
          disabled={!groupName.trim() || selected.length === 0}
        >
          <Text style={styles.createBtnText}>Create</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={styles.groupNameInput}
        placeholder="Group name..."
        placeholderTextColor="#999"
        value={groupName}
        onChangeText={setGroupName}
      />
      {selected.length > 0 && (
        <View style={styles.selectedRow}>
          {selected.map((u) => (
            <TouchableOpacity key={u.userId} style={styles.selectedChip} onPress={() => toggleSelect(u)}>
              <Text style={styles.selectedChipText}>{u.name} ✕</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <Text style={styles.sectionTitle}>Online users ({onlineUsers.length})</Text>
      <FlatList
        data={onlineUsers}
        keyExtractor={(item) => item.userId}
        renderItem={renderUser}
        ListEmptyComponent={<Text style={styles.empty}>No users online</Text>}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#6C63FF' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  createBtn: { backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  createBtnDisabled: { opacity: 0.5 },
  createBtnText: { color: '#6C63FF', fontWeight: '700', fontSize: 14 },
  groupNameInput: { margin: 12, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, height: 48, fontSize: 15, color: '#1A1A2E', elevation: 1 },
  selectedRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, marginBottom: 8, gap: 6 },
  selectedChip: { backgroundColor: '#EEF0FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  selectedChipText: { color: '#6C63FF', fontSize: 13, fontWeight: '600' },
  sectionTitle: { paddingHorizontal: 16, color: '#999', fontSize: 13, marginBottom: 8 },
  userItem: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#fff', marginHorizontal: 12, marginBottom: 8, borderRadius: 14, elevation: 1 },
  userItemSelected: { borderWidth: 1.5, borderColor: '#6C63FF' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 18, fontWeight: '700', color: '#6C63FF' },
  userName: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1A1A2E' },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center' },
  checkSelected: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  checkMark: { color: '#fff', fontSize: 12, fontWeight: '700' },
  empty: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 15 },
});

export default CreateGroupScreen;