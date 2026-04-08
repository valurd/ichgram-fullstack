const express = require('express');
const { toggleLike, getPostLikes } = require('../controllers/likeController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/:postId/toggle', authMiddleware, toggleLike);
router.get('/:postId', getPostLikes);

module.exports = router;
