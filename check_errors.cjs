const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  
  console.log('=== TESTING ADMIN FRONTEND ===');
  let page1 = await browser.newPage();
  page1.on('console', msg => console.log('ADMIN CONSOLE:', msg.type(), msg.text()));
  page1.on('pageerror', err => console.error('ADMIN PAGE_ERROR:', err.message));
  try {
    await page1.goto('http://localhost:5173', { waitUntil: 'networkidle2', timeout: 5000 });
  } catch (e) {
    console.log('Error opening admin/user:', e.message);
  }

  console.log('=== TESTING VENDOR FRONTEND ===');
  let page2 = await browser.newPage();
  page2.on('console', msg => console.log('VENDOR CONSOLE:', msg.type(), msg.text()));
  page2.on('pageerror', err => console.error('VENDOR PAGE_ERROR:', err.message));
  try {
    // Check ports 5174, 5175, 5176
    await page2.goto('http://localhost:5174', { waitUntil: 'networkidle2', timeout: 5000 });
  } catch (e) {
    console.log('Error opening port 5174:', e.message);
  }

  await browser.close();
})();
