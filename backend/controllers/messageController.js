const Message = require('../models/messageModel');
const User = require('../models/userModel');
const createNotification = require('../utils/createNotification');

const createRoomId = (userA, userB) => [String(userA), String(userB)].sort().join(':');

const getMessages = async (req, res) => {
  try {
    const { targetUserId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: targetUserId },
        { sender: targetUserId, receiver: req.user._id },
      ],
    })
      .populate('sender', 'username fullName profileImage')
      .populate('receiver', 'username fullName profileImage')
      .sort({ createdAt: 1 });

    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get messages', error: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { targetUserId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver: targetUserId,
      text: text.trim(),
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username fullName profileImage')
      .populate('receiver', 'username fullName profileImage');

    const roomId = createRoomId(req.user._id, targetUserId);

    req.io.to(`user:${targetUserId}`).emit('receiveMessage', populatedMessage);
    req.io.to(roomId).emit('receiveMessage', populatedMessage);

    await createNotification({
      recipient: targetUserId,
      sender: req.user._id,
      type: 'message',
      text: 'sent you a message',
    });

    return res.status(201).json({
      message: 'Message sent successfully',
      data: populatedMessage,
      roomId,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to send message', error: error.message });
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
