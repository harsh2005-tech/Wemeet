import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform,
} from 'react-native';
import socketService from '../services/socketService';

const GroupChatScreen = ({ navigation, route }) => {
  const { userId, userName, groupId, groupName } = route.params;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);
  const flatListRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    navigation.setOptions({ title: groupName });
    socketService.joinGroup(groupId);
    fetchHistory();

    socketService.onGroupMessageReceive(({ groupId: gid, message }) => {
      if (gid === groupId) {
        setMessages((prev) => [...prev, message]);
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    });

    socketService.onGroupTypingUpdate(({ userId: uid, name, isTyping }) => {
      if (uid === userId) return;
      setTypingUsers((prev) =>
        isTyping ? (prev.includes(name) ? prev : [...prev, name]) : prev.filter((n) => n !== name)
      );
    });

    return () => {
      socketService.socket?.off('group:message:receive');
      socketService.socket?.off('group:typing:update');
    };
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`http://10.250.86.212:3000/groups/${groupId}/messages`);
      const data = await res.json();
      setMessages(data);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e) {}
  };

  const handleSend = () => {
    if (!text.trim()) return;
    socketService.sendGroupMessage(groupId, text.trim());
    setText('');
    socketService.sendGroupTypingStop(groupId);
  };

  const handleTyping = (val) => {
    setText(val);
    socketService.sendGroupTypingStart(groupId);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socketService.sendGroupTypingStop(groupId), 1500);
  };

  const renderMessage = ({ item, index }) => {
    const isMine = item.senderId === userId;
    const showName = !isMine && messages[index - 1]?.senderId !== item.senderId;
    return (
      <View style={[styles.msgRow, isMine ? styles.msgRowRight : styles.msgRowLeft]}>
        {!isMine && (
          <View style={styles.smallAvatar}>
            <Text style={styles.smallAvatarText}>{item.senderName[0].toUpperCase()}</Text>
          </View>
        )}
        <View style={{ maxWidth: '72%' }}>
          {showName && <Text style={styles.senderName}>{item.senderName}</Text>}
          <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
            <Text style={[styles.msgText, isMine && styles.msgTextMine]}>{item.text}</Text>
            <Text style={[styles.msgTime, isMine && styles.msgTimeMine]}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex} keyboardVerticalOffset={90}>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.msgList}
          ListEmptyComponent={<Text style={styles.empty}>No messages yet 👋</Text>}
        />
        {typingUsers.length > 0 && (
          <View style={styles.typingRow}>
            <Text style={styles.typingText}>
              {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
            </Text>
          </View>
        )}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#999"
            value={text}
            onChangeText={handleTyping}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim()}
          >
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F0F2FF' },
  flex: { flex: 1 },
  msgList: { padding: 12, paddingBottom: 8 },
  msgRow: { flexDirection: 'row', marginBottom: 6, alignItems: 'flex-end' },
  msgRowRight: { justifyContent: 'flex-end' },
  msgRowLeft: { justifyContent: 'flex-start' },
  smallAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  smallAvatarText: { fontSize: 12, fontWeight: '700', color: '#6C63FF' },
  senderName: { fontSize: 11, color: '#6C63FF', fontWeight: '600', marginBottom: 2, marginLeft: 2 },
  bubble: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18 },
  bubbleMine: { backgroundColor: '#6C63FF', borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: '#fff', borderBottomLeftRadius: 4, elevation: 1 },
  msgText: { fontSize: 15, color: '#1A1A2E', lineHeight: 20 },
  msgTextMine: { color: '#fff' },
  msgTime: { fontSize: 10, color: '#999', marginTop: 4, alignSelf: 'flex-end' },
  msgTimeMine: { color: 'rgba(255,255,255,0.7)' },
  typingRow: { paddingHorizontal: 16, paddingBottom: 4 },
  typingText: { fontSize: 12, color: '#6C63FF', fontStyle: 'italic' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: 8, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
  input: { flex: 1, minHeight: 44, maxHeight: 120, backgroundColor: '#F0F2FF', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: '#1A1A2E', marginRight: 8 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6C63FF', alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { backgroundColor: '#C4C4C4' },
  sendIcon: { color: '#fff', fontSize: 16 },
  empty: { textAlign: 'center', color: '#999', marginTop: 60, fontSize: 15 },
});

export default GroupChatScreen;