const express = require('express');
const { getMessages, sendMessage } = require('../controllers/messageController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/:targetUserId', authMiddleware, getMessages);
router.post('/:targetUserId', authMiddleware, sendMessage);

module.exports = router;
