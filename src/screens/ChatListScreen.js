import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import socketService from '../services/socketService';
import { SafeAreaView } from 'react-native-safe-area-context';

const SERVER_URL = 'http://10.250.86.212:3000';

const ChatListScreen = ({ navigation, route }) => {
  const { userId, userName } = route.params;
  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('chats');

  useEffect(() => {
    socketService.connect(userId, userName);
    socketService.onUsersOnline(() => {
      fetchContacts();
    });
    return () => socketService.removeAllListeners();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchContacts();
      fetchGroups();
    }, [userId])
  );

  const fetchContacts = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/contacts/${userId}`);
      const data = await res.json();
      setContacts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log('Contacts error:', e.message);
    }
  };

  const fetchGroups = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/groups/user/${userId}`);
      const data = await res.json();
      setGroups(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log('Groups error:', e.message);
    }
  };

  const filteredContacts = contacts.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  const filteredGroups = groups.filter((g) =>
    g.name?.toLowerCase().includes(search.toLowerCase())
  );

  const renderContactItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('Chat', {
        userId,
        userName,
        targetUserId: item.userId,
        targetUserName: item.name,
      })}
    >
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
        </View>
        {item.isOnline && <View style={styles.onlineDot} />}
      </View>
      <View style={styles.itemInfo}>
        <View style={styles.itemRow}>
          <Text style={styles.itemName}>{item.name}</Text>
          {item.lastMessage?.timestamp && (
            <Text style={styles.itemTime}>
              {new Date(item.lastMessage.timestamp).toLocaleTimeString([], {
                hour: '2-digit', minute: '2-digit',
              })}
            </Text>
          )}
        </View>
        <Text style={styles.itemSub} numberOfLines={1}>
          {item.isOnline ? '🟢 Online' : item.lastMessage?.text || '+91 ' + item.phone}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderGroupItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('GroupChat', {
        userId, userName,
        groupId: item.groupId,
        groupName: item.name,
      })}
    >
      <View style={styles.avatarContainer}>
        <View style={[styles.avatar, styles.groupAvatar]}>
          <Text style={styles.groupAvatarText}>👥</Text>
        </View>
      </View>
      <View style={styles.itemInfo}>
        <View style={styles.itemRow}>
          <Text style={styles.itemName}>{item.name}</Text>
          {item.lastMessage?.timestamp && (
            <Text style={styles.itemTime}>
              {new Date(item.lastMessage.timestamp).toLocaleTimeString([], {
                hour: '2-digit', minute: '2-digit',
              })}
            </Text>
          )}
        </View>
        <Text style={styles.itemSub} numberOfLines={1}>
          {item.lastMessage?.text || 'No messages yet'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>WeMeet</Text>
        <View style={styles.headerBtns}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => navigation.navigate('AddContact', { userId, userName })}
          >
            <Text style={styles.headerBtnText}>👤+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => navigation.navigate('CreateGroup', { userId, userName })}
          >
            <Text style={styles.headerBtnText}>👥+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => navigation.navigate('ProfileSetup', {
              userId,
              isEditing: true,
            })}
          >
            <Text style={styles.headerBtnText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'chats' && styles.tabActive]}
          onPress={() => setActiveTab('chats')}
        >
          <Text style={[styles.tabText, activeTab === 'chats' && styles.tabTextActive]}>
            Chats ({filteredContacts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'groups' && styles.tabActive]}
          onPress={() => setActiveTab('groups')}
        >
          <Text style={[styles.tabText, activeTab === 'groups' && styles.tabTextActive]}>
            Groups ({filteredGroups.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {activeTab === 'chats' ? (
        <FlatList
          data={filteredContacts}
          keyExtractor={(item) => item.userId}
          renderItem={renderContactItem}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>👤</Text>
              <Text style={styles.emptyText}>Koi contact nahi</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('AddContact', { userId, userName })}
              >
                <Text style={styles.addBtnText}>+ Contact Add Karo</Text>
              </TouchableOpacity>
            </View>
          }
        />
      ) : (
        <FlatList
          data={filteredGroups}
          keyExtractor={(item) => item.groupId}
          renderItem={renderGroupItem}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>👥</Text>
              <Text style={styles.emptyText}>Koi group nahi</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('CreateGroup', { userId, userName })}
              >
                <Text style={styles.addBtnText}>+ Group Banao</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16,
    paddingVertical: 12, backgroundColor: '#6C63FF',
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#fff' },
  headerBtns: { flexDirection: 'row', gap: 8 },
  headerBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  headerBtnText: { fontSize: 16 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    margin: 12, backgroundColor: '#fff',
    borderRadius: 12, paddingHorizontal: 12, elevation: 2,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, height: 44, fontSize: 15, color: '#1A1A2E' },
  tabs: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 8 },
  tab: {
    flex: 1, paddingVertical: 10, alignItems: 'center',
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: '#6C63FF' },
  tabText: { fontSize: 14, color: '#999', fontWeight: '500' },
  tabTextActive: { color: '#6C63FF', fontWeight: '700' },
  item: {
    flexDirection: 'row', alignItems: 'center',
    padding: 14, backgroundColor: '#fff',
    marginHorizontal: 12, marginBottom: 8,
    borderRadius: 14, elevation: 1,
  },
  avatarContainer: { position: 'relative', marginRight: 12 },
  avatar: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: '#EEF0FF',
    alignItems: 'center', justifyContent: 'center',
  },
  groupAvatar: { backgroundColor: '#FFF0EE' },
  avatarText: { fontSize: 20, fontWeight: '700', color: '#6C63FF' },
  groupAvatarText: { fontSize: 22 },
  onlineDot: {
    position: 'absolute', bottom: 2, right: 2,
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: '#10B981', borderWidth: 2, borderColor: '#fff',
  },
  itemInfo: { flex: 1 },
  itemRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  itemName: { fontSize: 16, fontWeight: '600', color: '#1A1A2E' },
  itemTime: { fontSize: 11, color: '#9CA3AF' },
  itemSub: { fontSize: 13, color: '#9CA3AF', marginTop: 2 },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16, color: '#9CA3AF', marginBottom: 16 },
  addBtn: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 25,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default ChatListScreen;