const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./src/models/User');
const Vendor = require('./src/models/Vendor');
const { sendPushNotification } = require('./src/utils/pushHelper');

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('Connected to DB');
  
  const users = await User.find({ pushSubscription: { $ne: null } });
  console.log(`Found ${users.length} users with push subscriptions`);
  for (const user of users) {
    await sendPushNotification(user.pushSubscription, {
      title: 'Test User Push',
      body: 'This is a test push from the backend',
      url: '/'
    });
  }

  const vendors = await Vendor.find({ pushSubscription: { $ne: null } });
  console.log(`Found ${vendors.length} vendors with push subscriptions`);
  for (const vendor of vendors) {
    await sendPushNotification(vendor.pushSubscription, {
      title: 'Test Vendor Push',
      body: 'This is a test push from the backend',
      url: '/'
    });
  }

  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
