import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch();
  
  // Mobile test (390x844)
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  await page.goto('http://localhost:5173/');
  
  // Wait explicitly for .scene.is-ready and let transition settle
  await page.waitForSelector('.scene.is-ready', { state: 'visible', timeout: 5000 });
  await page.waitForTimeout(700);

  // 1. Sealed envelope - should be 100% solid green without white triangles
  await page.screenshot({ path: 'sealed_check.png' });

  // 2. Click wax seal to open
  const env = page.locator('.envelope');
  await env.click({ force: true });

  // 3. Opening phase: announcement "YOU ARE CORDIALLY invited"
  await page.waitForTimeout(1400);
  await page.screenshot({ path: 'announcement_check.png' });

  // 4. Reveal phase & Done: fullscreen hero
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'fullscreen_check.png' });

  await browser.close();
  console.log('Check finished');
})();
