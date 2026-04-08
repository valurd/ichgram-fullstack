const Comment = require('../models/commentModel');
const Post = require('../models/postModel');
const createNotification = require('../utils/createNotification');

const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { postId } = req.params;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const comment = await Comment.create({
      user: req.user._id,
      post: postId,
      text: text.trim(),
    });

    post.commentsCount += 1;
    await post.save();

    await createNotification({
      recipient: post.author,
      sender: req.user._id,
      type: 'comment',
      post: post._id,
      text: 'commented on your post',
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      'user',
      'username fullName profileImage'
    );

    return res.status(201).json({
      message: 'Comment added successfully',
      comment: populatedComment,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add comment', error: error.message });
  }
};

const getPostComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('user', 'username fullName profileImage')
      .sort({ createdAt: -1 });

    return res.status(200).json(comments);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get comments', error: error.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId).populate('post');

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const canDelete =
      String(comment.user) === String(req.user._id) ||
      String(comment.post.author) === String(req.user._id);

    if (!canDelete) {
      return res.status(403).json({ message: 'You cannot delete this comment' });
    }

    await comment.deleteOne();
    await Post.findByIdAndUpdate(comment.post._id, {
      $inc: { commentsCount: -1 },
    });

    return res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete comment', error: error.message });
  }
};

module.exports = {
  addComment,
  getPostComments,
  deleteComment,
};
