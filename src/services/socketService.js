import { io } from 'socket.io-client';

// Real device ke liye apna Mac IP daalo
// Terminal mein: ipconfig getifaddr en0
const SERVER_URL = 'http://10.250.86.212:3000';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect(userId, name, avatar = '') {
    if (this.socket?.connected) return this.socket;

    this.socket = io(SERVER_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket.id);
      this.socket.emit('user:join', { userId, name, avatar });
    });

    this.socket.on('disconnect', () => console.log('❌ Socket disconnected'));
    this.socket.on('connect_error', (err) => console.log('⚠️ Error:', err.message));

    return this.socket;
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  joinChat(targetUserId) {
    this.socket?.emit('chat:join', { targetUserId });
  }

  sendMessage(targetUserId, text) {
    this.socket?.emit('message:send', { targetUserId, text });
  }

  sendTypingStart(targetUserId) {
    this.socket?.emit('typing:start', { targetUserId });
  }

  sendTypingStop(targetUserId) {
    this.socket?.emit('typing:stop', { targetUserId });
  }

  onMessageReceive(callback) {
    this.socket?.on('message:receive', callback);
  }

  onTypingUpdate(callback) {
    this.socket?.on('typing:update', callback);
  }

  createGroup(name, memberIds, callback) {
    this.socket?.emit('group:create', { name, memberIds }, callback);
  }

  joinGroup(groupId) {
    this.socket?.emit('group:join', { groupId });
  }

  sendGroupMessage(groupId, text) {
    this.socket?.emit('group:message:send', { groupId, text });
  }

  sendGroupTypingStart(groupId) {
    this.socket?.emit('group:typing:start', { groupId });
  }

  sendGroupTypingStop(groupId) {
    this.socket?.emit('group:typing:stop', { groupId });
  }

  onGroupMessageReceive(callback) {
    this.socket?.on('group:message:receive', callback);
  }

  onGroupTypingUpdate(callback) {
    this.socket?.on('group:typing:update', callback);
  }

  onGroupCreated(callback) {
    this.socket?.on('group:created', callback);
  }

  onUsersOnline(callback) {
    this.socket?.on('users:online', callback);
  }

  removeAllListeners() {
    this.socket?.removeAllListeners();
  }
}

export default new SocketService();