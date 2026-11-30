import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--disable-gpu-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', error => errors.push(error.stack ?? error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
await page.goto(pathToFileURL(resolve('The-Memory-Room.html')).href);
await page.waitForTimeout(800);
const before = await page.locator('#pause').isVisible();
await page.locator('#enter').click();
await page.waitForTimeout(300);
const after = await page.locator('#pause').isVisible();
const pointerLocked = await page.evaluate(() => document.pointerLockElement?.id === 'world');
await page.screenshot({ path: 'browser-check.png' });
await page.keyboard.press('m');
const mapOpened = await page.locator('#map').isVisible();
await page.keyboard.press('m');
const mapClosed = !(await page.locator('#map').isVisible());
console.log(JSON.stringify({ before, after, pointerLocked, mapOpened, mapClosed, title: await page.title(), errors }, null, 2));
await browser.close();
if (errors.length || !before || after || !mapOpened || !mapClosed) process.exitCode = 1;
