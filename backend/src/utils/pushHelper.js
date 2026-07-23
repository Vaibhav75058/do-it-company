const webpush = require('web-push');
const dotenv = require('dotenv');

dotenv.config();

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

const sendPushNotification = async (subscription, dataToSend) => {
  if (!subscription) {
    return;
  }
  try {
    await webpush.sendNotification(subscription, JSON.stringify(dataToSend));
    console.log('Push notification sent successfully');
  } catch (error) {
    console.error('Error sending push notification:', error);
  }
};

module.exports = { sendPushNotification };
