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

  // First go to home
  await page.goto('http://localhost:5173/');
  
  // Wait for React to load
  await new Promise(r => setTimeout(r, 2000));
  
  // Set fake token
  await page.evaluate(() => {
    localStorage.setItem('token', 'fake-token');
    // We need to bypass the backend check or simulate it. 
    // Wait, the backend will return 401 for a fake token, which triggers logout().
    // We need the backend to accept it or mock the fetch.
  });
  
  await browser.close();
})();
