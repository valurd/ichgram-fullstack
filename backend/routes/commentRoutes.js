const express = require('express');
const {
  addComment,
  getPostComments,
  deleteComment,
} = require('../controllers/commentController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/:postId', getPostComments);
router.post('/:postId', authMiddleware, addComment);
router.delete('/:commentId', authMiddleware, deleteComment);

module.exports = router;
