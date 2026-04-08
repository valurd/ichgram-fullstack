const Like = require('../models/likeModel');
const Post = require('../models/postModel');
const Notification = require('../models/notificationModel');
const createNotification = require('../utils/createNotification');

const toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingLike = await Like.findOne({ user: req.user._id, post: postId });

    if (existingLike) {
      await existingLike.deleteOne();
      post.likesCount = Math.max(0, post.likesCount - 1);
      await post.save();
      await Notification.deleteMany({
        recipient: post.author,
        sender: req.user._id,
        post: post._id,
        type: 'like',
      });

      return res.status(200).json({
        message: 'Like removed',
        liked: false,
        likesCount: post.likesCount,
      });
    }

    await Like.create({ user: req.user._id, post: postId });
    post.likesCount += 1;
    await post.save();

    await createNotification({
      recipient: post.author,
      sender: req.user._id,
      type: 'like',
      post: post._id,
      text: 'liked your post',
    });

    return res.status(201).json({
      message: 'Post liked',
      liked: true,
      likesCount: post.likesCount,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to toggle like', error: error.message });
  }
};

const getPostLikes = async (req, res) => {
  try {
    const likes = await Like.find({ post: req.params.postId })
      .populate('user', 'username fullName profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json(likes);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get likes', error: error.message });
  }
};

module.exports = {
  toggleLike,
  getPostLikes,
};
