// Captures the still pictures the 3D scenes show while they load (public/hero/poster*.webp,
// public/about/poster.webp). Each is the scene's own first frame, drawn by the real scene, so the switch
// from picture to live scene is invisible. Run it again whenever a scene's look changes:
//
//   pnpm build && pnpm preview        (in one terminal)
//   pnpm posters                      (in another; BASE_URL=... to point it elsewhere)
//
// The canvases are transparent, so one picture serves both themes.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:4321";

// keep the WebGL picture readable after it is drawn, and let the hero's animation be held still
const setup = () => {
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) {
    return getContext.call(this, type, /webgl/.test(type) ? { ...attrs, preserveDrawingBuffer: true } : attrs);
  };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => (window.__holdFrames ? 0 : raf(cb));
};

async function save(dataUrl, file) {
  await writeFile(new URL(`../public/${file}`, import.meta.url), Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log(`saved public/${file}`);
}

/** The hero with the avatar in, at the frame its animation starts from (sitting at the desk). */
async function hero(browser, viewport, file) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.addInitScript(setup);
  await page.goto(BASE + "/");
  await page.waitForFunction(() => document.querySelector("[data-hero-scene]")?.__heroScene);
  const dataUrl = await page.evaluate(async () => {
    const el = document.querySelector("[data-hero-scene]");
    window.__holdFrames = true; // from here the animation never advances: it starts only once the model is in
    await el.__heroScene.ready;
    el.__heroScene.renderAt(el.__heroScene.startTime);
    return el.querySelector("canvas").toDataURL("image/webp", 0.86);
  });
  await save(dataUrl, file);
  await page.close();
}

/** The About scene with everything settled (what reduced motion shows): her photo and the things around her, still. */
async function about(browser, file) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await page.addInitScript(setup);
  await page.goto(BASE + "/portfolio/");
  // the loading picture leaves once the photo is in and the settled scene is drawn
  await page.locator(".about-scene canvas").waitFor();
  await page.locator(".scene-shell .scene-poster").waitFor({ state: "detached", timeout: 30000 });
  const dataUrl = await page.evaluate(() => document.querySelector(".about-scene canvas").toDataURL("image/webp", 0.86));
  await save(dataUrl, file);
  await page.close();
}

const browser = await chromium.launch();
// no service worker, so every picture is drawn from what the server sends now
const newPage = browser.newPage.bind(browser);
browser.newPage = (options) => newPage({ ...options, serviceWorkers: "block" });
await hero(browser, { width: 1440, height: 900 }, "hero/poster.webp"); // the 6:5 scene
await hero(browser, { width: 390, height: 844 }, "hero/poster-tall.webp"); // the 2:3 scene on phones
await about(browser, "about/poster.webp");
await browser.close();
