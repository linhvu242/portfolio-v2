/*
 * Prints the CV page of the finished build to dist/cv/, one PDF for each language, so that the file a visitor
 * downloads always says what the page says. Runs after `vite build`. On Vercel it brings its own Chrome; elsewhere it
 * uses the one that is installed, or the one at PUPPETEER_EXECUTABLE_PATH.
 */
import {mkdir, writeFile} from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import {preview} from 'vite';
import {CV} from '../src/cv/content.js';

const WIDTH = 607, HEIGHT = 983;   // of the design, in points
const PX = 96 / 72;

async function openBrowser() {
  if (!process.env.VERCEL) return puppeteer.launch({channel: 'chrome', args: ['--no-sandbox']});
  const {default: chromium} = await import('@sparticuz/chromium');
  return puppeteer.launch({args: chromium.args, executablePath: await chromium.executablePath(), headless: 'shell'});
}

const server = await preview({preview: {port: 4199, strictPort: false}, logLevel: 'warn'});
const browser = await openBrowser();
try {
  await mkdir('dist/cv', {recursive: true});
  const page = await browser.newPage();
  await page.setViewport({width: Math.ceil(WIDTH * PX), height: Math.ceil(HEIGHT * PX)});
  await page.emulateMediaType('print');
  for (const [language, {pdf, name}] of Object.entries(CV)) {
    await page.goto(new URL(`cv.html?lang=${language}`, server.resolvedUrls.local[0]).href, {waitUntil: 'networkidle0'});
    const height = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.querySelector('.cv-sheet').getBoundingClientRect().height;
    });
    const data = await page.pdf({
      width: `${WIDTH * PX}px`, height: `${Math.ceil(height) + 1}px`,   // one page, longer when there is more to say
      printBackground: true
    });
    const text = Buffer.from(data).toString('latin1');
    const pages = text.match(/\/Type\s*\/Page\b/g)?.length;
    if (pages !== 1) throw new Error(`${pdf}: ${pages} pages instead of 1`);
    await writeFile(`dist/cv/${pdf}`, data);
    console.log(`dist/cv/${pdf}  ${Math.round(data.length / 1024)} kB  (${name}, ${language})`);
  }
} finally {
  await browser.close();
  await server.close();
}
