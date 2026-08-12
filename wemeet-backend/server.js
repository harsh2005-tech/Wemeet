require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const User = require('./models/User');
const Message = require('./models/Message');
const Group = require('./models/Group');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// ─── MongoDB Connect ───────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.log('❌ MongoDB error:', err.message));

// ─── Online users ─────────────────────────────────────────────────────────────
const onlineSockets = {};
const getRoomId = (id1, id2) => [id1, id2].sort().join('_');
const getOnlineUsers = () => Object.values(onlineSockets).map(({ userId, name, avatar }) => ({ userId, name, avatar }));

// ─── REST APIs ────────────────────────────────────────────────────────────────

// User save/update
app.post('/users', async (req, res) => {
  try {
    const { userId, name, phone, bio, avatar } = req.body;
    const user = await User.findOneAndUpdate(
      { userId },
      { userId, name, phone, bio, avatar },
      { upsert: true, new: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User by userId
app.get('/users/:userId', async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.params.userId });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User by phone
app.get('/users/phone/:phone', async (req, res) => {
  try {
    const user = await User.findOne({ phone: req.params.phone });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      userId: user.userId,
      name: user.name,
      bio: user.bio,
      phone: user.phone,
      isOnline: user.isOnline,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Contact add karo
app.post('/contacts', async (req, res) => {
  try {
    const { userId, contactUserId } = req.body;
    await User.findOneAndUpdate(
      { userId },
      { $addToSet: { contacts: contactUserId } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Apne contacts lo
app.get('/contacts/:userId', async (req, res) => {
  try {
    const user = await User.findOne({ userId: req.params.userId });
    if (!user) return res.json([]);
    const contacts = await User.find(
      { userId: { $in: user.contacts || [] } },
      { userId: 1, name: 1, phone: 1, bio: 1, isOnline: 1, lastSeen: 1 }
    );
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Private messages
app.get('/messages/:roomId', async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.roomId })
      .sort({ createdAt: 1 }).limit(50);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Group messages
app.get('/groups/:groupId/messages', async (req, res) => {
  try {
    const messages = await Message.find({ roomId: req.params.groupId, type: 'group' })
      .sort({ createdAt: 1 }).limit(50);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// All groups
app.get('/groups', async (req, res) => {
  try {
    const groups = await Group.find().sort({ updatedAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User ke groups
app.get('/groups/user/:userId', async (req, res) => {
  try {
    const groups = await Group.find({ members: req.params.userId });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Socket.io ────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('🔌 Connected:', socket.id);

  socket.on('user:join', async ({ userId, name, avatar }) => {
    onlineSockets[socket.id] = { userId, name, avatar };
    socket.userId = userId;
    await User.findOneAndUpdate({ userId }, { isOnline: true, lastSeen: new Date() });
    const userGroups = await Group.find({ members: userId });
    userGroups.forEach((g) => socket.join(g.groupId));
    io.emit('users:online', getOnlineUsers());
    console.log(`👤 ${name} joined`);
  });

  socket.on('chat:join', ({ targetUserId }) => {
    socket.join(getRoomId(socket.userId, targetUserId));
  });

  socket.on('message:send', async ({ targetUserId, text }) => {
    const roomId = getRoomId(socket.userId, targetUserId);
    const sender = onlineSockets[socket.id];
    const message = new Message({
      roomId, senderId: socket.userId,
      senderName: sender?.name || 'Unknown',
      text, type: 'private',
    });
    await message.save();
    io.to(roomId).emit('message:receive', {
      roomId,
      message: {
        id: message._id,
        senderId: message.senderId,
        senderName: message.senderName,
        text: message.text,
        timestamp: message.createdAt,
      },
    });
  });

  socket.on('typing:start', ({ targetUserId }) => {
    socket.to(getRoomId(socket.userId, targetUserId))
      .emit('typing:update', { userId: socket.userId, isTyping: true });
  });

  socket.on('typing:stop', ({ targetUserId }) => {
    socket.to(getRoomId(socket.userId, targetUserId))
      .emit('typing:update', { userId: socket.userId, isTyping: false });
  });

  socket.on('group:create', async ({ name, memberIds }, callback) => {
    const groupId = uuidv4();
    const group = new Group({ groupId, name, members: memberIds, createdBy: socket.userId });
    await group.save();
    memberIds.forEach((uid) => {
      const entry = Object.entries(onlineSockets).find(([, u]) => u.userId === uid);
      if (entry) io.sockets.sockets.get(entry[0])?.join(groupId);
    });
    io.to(groupId).emit('group:created', { groupId, name, members: memberIds });
    callback?.({ groupId });
  });

  socket.on('group:join', ({ groupId }) => socket.join(groupId));

  socket.on('group:message:send', async ({ groupId, text }) => {
    const group = await Group.findOne({ groupId });
    if (!group) return;
    const sender = onlineSockets[socket.id];
    const message = new Message({
      roomId: groupId, senderId: socket.userId,
      senderName: sender?.name || 'Unknown',
      text, type: 'group',
    });
    await message.save();
    await Group.findOneAndUpdate({ groupId }, {
      lastMessage: { text, senderId: socket.userId, senderName: sender?.name, timestamp: new Date() },
    });
    io.to(groupId).emit('group:message:receive', {
      groupId,
      message: {
        id: message._id,
        senderId: message.senderId,
        senderName: message.senderName,
        text: message.text,
        timestamp: message.createdAt,
      },
    });
  });

  socket.on('group:typing:start', ({ groupId }) => {
    socket.to(groupId).emit('group:typing:update', {
      userId: socket.userId, name: onlineSockets[socket.id]?.name, isTyping: true,
    });
  });

  socket.on('group:typing:stop', ({ groupId }) => {
    socket.to(groupId).emit('group:typing:update', {
      userId: socket.userId, name: onlineSockets[socket.id]?.name, isTyping: false,
    });
  });

  socket.on('disconnect', async () => {
    const user = onlineSockets[socket.id];
    if (user) {
      await User.findOneAndUpdate({ userId: user.userId }, { isOnline: false, lastSeen: new Date() });
      delete onlineSockets[socket.id];
      io.emit('users:online', getOnlineUsers());
      console.log(`👋 ${user.name} left`);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`🚀 WeMeet server running on port ${PORT}`));