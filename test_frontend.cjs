const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  
  // Test User Frontend (5173)
  console.log('--- Testing User Frontend ---');
  let page = await browser.newPage();
  page.on('console', msg => console.log('USER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.error('USER PAGE_ERROR:', err.message));
  try {
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 5000 });
    console.log('User frontend loaded successfully.');
  } catch (e) {
    console.log('User frontend load failed:', e.message);
  }

  await browser.close();
})();
