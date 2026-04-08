const User = require('../models/userModel');

const searchUsers = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();

    if (!q) {
      return res.status(200).json([]);
    }

    const regex = new RegExp(q, 'i');

    const users = await User.find({
      $or: [
        { username: regex },
        { fullName: regex },
      ],
    })
      .select('-password')
      .limit(20);

    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({ message: 'Search failed', error: error.message });
  }
};

module.exports = {
  searchUsers,
};
