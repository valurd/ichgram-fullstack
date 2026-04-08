const Notification = require('../models/notificationModel');

const createNotification = async ({ recipient, sender, type, post = null, text = '' }) => {
  if (!recipient || !sender) {
    return null;
  }

  if (String(recipient) === String(sender) && type !== 'post') {
    return null;
  }

  return Notification.create({
    recipient,
    sender,
    type,
    post,
    text,
  });
};

module.exports = createNotification;
