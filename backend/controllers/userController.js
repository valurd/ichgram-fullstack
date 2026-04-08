const User = require('../models/userModel');
const Follow = require('../models/followModel');
const Post = require('../models/postModel');
const fileToBase64 = require('../utils/fileToBase64');

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const [postsCount, followersCount, followingCount] = await Promise.all([
      Post.countDocuments({ author: user._id }),
      Follow.countDocuments({ following: user._id }),
      Follow.countDocuments({ follower: user._id }),
    ]);

    return res.status(200).json({
      user,
      stats: {
        postsCount,
        followersCount,
        followingCount,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get profile', error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { username, fullName, bio } = req.body;

    if (username && username !== user.username) {
      const existing = await User.findOne({ username, _id: { $ne: user._id } });
      if (existing) {
        return res.status(409).json({ message: 'Username is already taken' });
      }
      user.username = username;
    }

    if (fullName !== undefined) {
      user.fullName = fullName;
    }

    if (bio !== undefined) {
      user.bio = bio;
    }

    if (req.file) {
      user.profileImage = fileToBase64(req.file);
    }

    await user.save();

    return res.status(200).json({
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateProfile,
};
