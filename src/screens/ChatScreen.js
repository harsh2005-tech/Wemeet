import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform,
  Animated, Dimensions,
} from 'react-native';
import socketService from '../services/socketService';

const getRoomId = (id1, id2) => [id1, id2].sort().join('_');
const SCREEN_WIDTH = Dimensions.get('window').width;

const ATTACHMENT_OPTIONS = [
  { icon: '📷', label: 'Camera',   color: '#FF6B6B' },
  { icon: '🖼️', label: 'Image',    color: '#6C63FF' },
  { icon: '🎥', label: 'Video',    color: '#F59E0B' },
  { icon: '📄', label: 'Document', color: '#10B981' },
  { icon: '📍', label: 'Location', color: '#3B82F6' },
];

const ChatScreen = ({ navigation, route }) => {
  const { userId, userName, targetUserId, targetUserName } = route.params;
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showAttach, setShowAttach] = useState(false);
  const flatListRef = useRef(null);
  const typingTimer = useRef(null);
  const slideAnim = useRef(new Animated.Value(-SCREEN_WIDTH)).current;
  const roomId = getRoomId(userId, targetUserId);

  useEffect(() => {
    navigation.setOptions({ title: targetUserName });
    socketService.joinChat(targetUserId);
    fetchHistory();

    socketService.onMessageReceive(({ roomId: rid, message }) => {
      if (rid === roomId) {
        setMessages((prev) => [...prev, message]);
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      }
    });

    socketService.onTypingUpdate(({ userId: uid, isTyping: typing }) => {
      if (uid === targetUserId) setIsTyping(typing);
    });

    return () => {
      socketService.socket?.off('message:receive');
      socketService.socket?.off('typing:update');
    };
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`http://10.250.86.212:3000/messages/${roomId}`);
      const data = await res.json();
      setMessages(data);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e) {}
  };

  const handleSend = () => {
    if (!text.trim()) return;
    socketService.sendMessage(targetUserId, text.trim());
    setText('');
    socketService.sendTypingStop(targetUserId);
  };

  const handleTyping = (val) => {
    setText(val);
    socketService.sendTypingStart(targetUserId);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socketService.sendTypingStop(targetUserId), 1500);
  };

  const openAttach = () => {
    setShowAttach(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const closeAttach = () => {
    Animated.timing(slideAnim, {
      toValue: -SCREEN_WIDTH,
      duration: 250,
      useNativeDriver: true,
    }).start(() => setShowAttach(false));
  };

  const handleAttachOption = (label) => {
    closeAttach();
    // TODO: handle karo — camera, gallery, etc.
    console.log('Selected:', label);
  };

  const renderMessage = ({ item }) => {
    const isMine = item.senderId === userId;
    return (
      <View style={[styles.msgRow, isMine ? styles.msgRowRight : styles.msgRowLeft]}>
        <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
          <Text style={[styles.msgText, isMine && styles.msgTextMine]}>{item.text}</Text>
          <Text style={[styles.msgTime, isMine && styles.msgTimeMine]}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.msgList}
          ListEmptyComponent={<Text style={styles.empty}>Say hi to {targetUserName}! 👋</Text>}
        />

        {isTyping && (
          <View style={styles.typingRow}>
            <Text style={styles.typingText}>{targetUserName} is typing...</Text>
          </View>
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          {/* Attachment Button */}
          <TouchableOpacity style={styles.attachBtn} onPress={openAttach}>
            <Text style={styles.attachIcon}>📎</Text>
          </TouchableOpacity>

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

      {/* Overlay */}
      {showAttach && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={closeAttach}
        />
      )}

      {/* Slide Panel */}
      {showAttach && (
        <Animated.View style={[styles.slidePanel, { transform: [{ translateX: slideAnim }] }]}>
          <Text style={styles.panelTitle}>Share</Text>
          {ATTACHMENT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.label}
              style={styles.optionRow}
              onPress={() => handleAttachOption(opt.label)}
            >
              <View style={[styles.optionIcon, { backgroundColor: opt.color + '20' }]}>
                <Text style={styles.optionEmoji}>{opt.icon}</Text>
              </View>
              <Text style={styles.optionLabel}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F0F2FF' },
  flex: { flex: 1 },
  msgList: { padding: 12, paddingBottom: 8 },
  msgRow: { marginBottom: 6 },
  msgRowRight: { alignItems: 'flex-end' },
  msgRowLeft: { alignItems: 'flex-start' },
  bubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18 },
  bubbleMine: { backgroundColor: '#6C63FF', borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: '#fff', borderBottomLeftRadius: 4, elevation: 1 },
  msgText: { fontSize: 15, color: '#1A1A2E', lineHeight: 20 },
  msgTextMine: { color: '#fff' },
  msgTime: { fontSize: 10, color: '#999', marginTop: 4, alignSelf: 'flex-end' },
  msgTimeMine: { color: 'rgba(255,255,255,0.7)' },
  typingRow: { paddingHorizontal: 16, paddingBottom: 4 },
  typingText: { fontSize: 12, color: '#6C63FF', fontStyle: 'italic' },

  // Input Bar
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end',
    padding: 8, backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#eee',
  },
  attachBtn: {
    width: 40, height: 44,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 4,
  },
  attachIcon: { fontSize: 22 },
  input: {
    flex: 1, minHeight: 44, maxHeight: 120,
    backgroundColor: '#F0F2FF', borderRadius: 22,
    paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 15, color: '#1A1A2E', marginRight: 8,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#6C63FF',
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: '#C4C4C4' },
  sendIcon: { color: '#fff', fontSize: 16 },
  empty: { textAlign: 'center', color: '#999', marginTop: 60, fontSize: 15 },

  // Overlay
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },

  // Slide Panel
  slidePanel: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    width: SCREEN_WIDTH * 0.70,
    backgroundColor: '#fff',
    paddingTop: 60, paddingHorizontal: 24,
    elevation: 20,
    shadowColor: '#000', shadowOpacity: 0.2,
    shadowOffset: { width: 4, height: 0 }, shadowRadius: 12,
  },
  panelTitle: {
    fontSize: 22, fontWeight: '700',
    color: '#1A1A2E', marginBottom: 28,
  },
  optionRow: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 24,
  },
  optionIcon: {
    width: 52, height: 52, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 16,
  },
  optionEmoji: { fontSize: 26 },
  optionLabel: { fontSize: 16, fontWeight: '600', color: '#1A1A2E' },
});

export default ChatScreen;