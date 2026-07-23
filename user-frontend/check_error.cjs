const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('pageerror', (err) => {
    console.error('PAGE_ERROR:', err.message);
  });
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error('CONSOLE_ERROR:', msg.text());
    }
  });

  await page.goto('http://localhost:5173/');
  
  // Wait for loading to finish
  await new Promise(r => setTimeout(r, 2000));
  
  // Go to profile
  await page.goto('http://localhost:5173/profile');
  
  await new Promise(r => setTimeout(r, 2000));
  
  await browser.close();
})();
