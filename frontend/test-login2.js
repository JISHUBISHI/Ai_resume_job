const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000/signup', { waitUntil: 'networkidle2' });
  
  await page.type('#fullName', 'Test User');
  await page.type('#email', 'test@example.com');
  await page.type('#password', 'password1234');
  
  await page.click('button[type="submit"]');
  
  // Wait a bit to let the toast or validation errors show up
  await new Promise(r => setTimeout(r, 2000));
  
  const content = await page.evaluate(() => {
    return document.body.innerText;
  });
  
  console.log("Page Text:");
  console.log(content);
  
  await browser.close();
})();
