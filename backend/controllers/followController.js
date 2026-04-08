const Follow = require('../models/followModel');
const User = require('../models/userModel');
const Notification = require('../models/notificationModel');
const createNotification = require('../utils/createNotification');

const toggleFollow = async (req, res) => {
  try {
    const targetUserId = req.params.userId;

    if (String(targetUserId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const existingFollow = await Follow.findOne({
      follower: req.user._id,
      following: targetUserId,
    });

    if (existingFollow) {
      await existingFollow.deleteOne();
      await Notification.deleteMany({
        recipient: targetUserId,
        sender: req.user._id,
        type: 'follow',
      });

      return res.status(200).json({
        message: 'Unfollowed successfully',
        following: false,
      });
    }

    await Follow.create({
      follower: req.user._id,
      following: targetUserId,
    });

    await createNotification({
      recipient: targetUserId,
      sender: req.user._id,
      type: 'follow',
      text: 'started following you',
    });

    return res.status(201).json({
      message: 'Followed successfully',
      following: true,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to toggle follow', error: error.message });
  }
};

const getFollowers = async (req, res) => {
  try {
    const followers = await Follow.find({ following: req.params.userId })
      .populate('follower', 'username fullName profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json(followers);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get followers', error: error.message });
  }
};

const getFollowing = async (req, res) => {
  try {
    const following = await Follow.find({ follower: req.params.userId })
      .populate('following', 'username fullName profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json(following);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get following', error: error.message });
  }
};

module.exports = {
  toggleFollow,
  getFollowers,
  getFollowing,
};
