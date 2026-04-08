const express = require('express');
const { getUserProfile, updateProfile } = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/:id', getUserProfile);
router.put('/profile', authMiddleware, upload.single('profile_image'), updateProfile);

module.exports = router;
