const fs = require('fs');
const files = [
  'user-frontend/src/pages/BookingForm.jsx',
  'user-frontend/src/pages/MyBookings.jsx',
  'user-frontend/src/pages/Profile.jsx',
  'user-frontend/src/pages/VendorListing.jsx'
];

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/<header[\s\S]*?<\/header>/, '<Navbar />');
  if(!content.includes('import Navbar')) {
    content = content.replace(/(import React.*?;\n)/, '$1import Navbar from \'../components/Navbar\';\n');
  }
  fs.writeFileSync(f, content);
});
console.log('Headers replaced with Navbar successfully.');
