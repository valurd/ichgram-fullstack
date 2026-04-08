const Post = require('../models/postModel');
const Like = require('../models/likeModel');
const Comment = require('../models/commentModel');
const Follow = require('../models/followModel');
const Notification = require('../models/notificationModel');
const fileToBase64 = require('../utils/fileToBase64');

const populatePost = (query) =>
  query.populate('author', 'username fullName profileImage');

const getAllPosts = async (req, res) => {
  try {
    const posts = await populatePost(Post.find().sort({ createdAt: -1 }));
    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get posts', error: error.message });
  }
};

const getExplorePosts = async (req, res) => {
  try {
    const posts = await populatePost(Post.find());
    const shuffled = posts.sort(() => Math.random() - 0.5);
    return res.status(200).json(shuffled);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get explore posts', error: error.message });
  }
};

const getUserPosts = async (req, res) => {
  try {
    const posts = await populatePost(
      Post.find({ author: req.params.userId }).sort({ createdAt: -1 })
    );

    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get user posts', error: error.message });
  }
};

const getPostById = async (req, res) => {
  try {
    const post = await populatePost(Post.findById(req.params.id));

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    return res.status(200).json(post);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get post', error: error.message });
  }
};

const createPost = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const { caption = '' } = req.body;

    const post = await Post.create({
      author: req.user._id,
      caption,
      image: fileToBase64(req.file),
    });

    const followers = await Follow.find({ following: req.user._id }).select('follower');

    if (followers.length) {
      const notificationDocs = followers.map((item) => ({
        recipient: item.follower,
        sender: req.user._id,
        type: 'post',
        post: post._id,
        text: 'published a new post',
      }));

      await Notification.insertMany(notificationDocs);
    }

    const populatedPost = await populatePost(Post.findById(post._id));

    return res.status(201).json({
      message: 'Post created successfully',
      post: populatedPost,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create post', error: error.message });
  }
};

const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can update only your own posts' });
    }

    if (req.body.caption !== undefined) {
      post.caption = req.body.caption;
    }

    if (req.file) {
      post.image = fileToBase64(req.file);
    }

    await post.save();

    const populatedPost = await populatePost(Post.findById(post._id));

    return res.status(200).json({
      message: 'Post updated successfully',
      post: populatedPost,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update post', error: error.message });
  }
};

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (String(post.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can delete only your own posts' });
    }

    await Promise.all([
      Post.findByIdAndDelete(post._id),
      Like.deleteMany({ post: post._id }),
      Comment.deleteMany({ post: post._id }),
      Notification.deleteMany({ post: post._id }),
    ]);

    return res.status(200).json({ message: 'Post deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete post', error: error.message });
  }
};

module.exports = {
  getAllPosts,
  getExplorePosts,
  getUserPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
