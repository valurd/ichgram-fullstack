const express = require('express');
const {
  toggleFollow,
  getFollowers,
  getFollowing,
} = require('../controllers/followController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/:userId/toggle', authMiddleware, toggleFollow);
router.get('/followers/:userId', getFollowers);
router.get('/following/:userId', getFollowing);

module.exports = router;
