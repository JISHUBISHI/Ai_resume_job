const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log("Navigating to signup...");
  await page.goto('http://localhost:3000/signup', { waitUntil: 'networkidle2' });
  
  console.log("Filling form...");
  await page.type('#fullName', 'Test User');
  await page.type('#email', 'test@example.com');
  await page.type('#password', 'password1234');
  
  console.log("Submitting form...");
  await page.click('button[type="submit"]');
  
  // Wait for navigation or a bit of time to see what happens
  try {
    await page.waitForNavigation({ timeout: 5000 });
    console.log("Navigated to:", page.url());
  } catch (e) {
    console.log("Did not navigate within 5 seconds.");
    console.log("Current URL:", page.url());
  }

  await browser.close();
})();
