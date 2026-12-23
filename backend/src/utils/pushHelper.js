const webpush = require('web-push');
const dotenv = require('dotenv');

dotenv.config();

let pushEnabled = false;
const { VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
if (VAPID_SUBJECT && VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  try {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    pushEnabled = true;
  } catch {
    console.warn('Push disabled: invalid VAPID configuration.');
  }
} else {
  console.warn('Push disabled: VAPID configuration is incomplete.');
}

const sendPushNotification = async (subscription, dataToSend) => {
  if (!pushEnabled || !subscription) {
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
