#!/usr/bin/env node
/**
 * Regenerates every image in the help area from the REAL current UI:
 *   client/public/guides/tour/*.png      - the main-screen tour (spotlighted)
 *   client/public/guides/tour/m/*.png    - the same tour on a phone
 *   client/public/guides/overview/1.png  - the one-page product overview
 *
 *   npm run guides
 *
 * Boots the real backend on a throwaway in-memory DB with fictional clients
 * (backend/src/test/guidesServer.ts) plus a Vite dev server, drives Chromium
 * with Playwright, and mocks only the two LLM-backed calls (chat, validation)
 * so no model is called and no API key is needed. Re-run after any UI change.
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import { chromium } from "@playwright/test";
import { TOUR } from "./tour.mjs";
import { MOBILE_TOUR } from "./tourMobile.mjs";
import { renderOverview } from "./overview.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BACKEND_PORT = 3003;
const CLIENT_PORT = 5175;
const BASE = `http://localhost:${CLIENT_PORT}`;
const OUT = path.join(ROOT, "client/public/guides");
const LANDING = path.join(ROOT, "client/public/landing");

function start(cmd, args, cwd, env) {
  // Own process group, so stopping it also stops npx's children (ts-node, vite).
  const child = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: "pipe", detached: true });
  child.stderr.on("data", (d) => process.env.DEBUG && process.stderr.write(d));
  return child;
}

async function waitFor(url, timeoutMs = 120_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`timed out waiting for ${url}`);
}

const servers = [
  start("npx", ["ts-node", "--transpile-only", "src/test/guidesServer.ts"], path.join(ROOT, "backend"), {
    GUIDES_BACKEND_PORT: String(BACKEND_PORT),
  }),
  start("npx", ["vite", "--port", String(CLIENT_PORT), "--strictPort"], path.join(ROOT, "client"), {
    API_PROXY_TARGET: `http://localhost:${BACKEND_PORT}`,
  }),
];

try {
  await waitFor(`http://localhost:${BACKEND_PORT}/api/health`);
  await waitFor(BASE);
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1.5,
    colorScheme: "light",
    locale: "he-IL",
  });
  const page = await context.newPage();
  for (const step of TOUR) {
    await step.capture(page, BASE);
    await page.screenshot({ path: path.join(OUT, "tour", `${step.file}.png`) });
    console.log(`[guides] tour/${step.file}.png`);
    if (step.after) await step.after(page);
  }
  // Clean product shot for the landing page hero: the tour ends on a client's
  // chat with no spotlight or dialog left open.
  fs.mkdirSync(LANDING, { recursive: true });
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(0, 799);
  await page.screenshot({ path: path.join(LANDING, "app.jpg"), type: "jpeg", quality: 82 });
  console.log("[guides] landing/app.jpg");
  await renderOverview(browser, page, BASE, ROOT, path.join(OUT, "overview", "1.png"));
  console.log("[guides] overview/1.png");

  // Phone version of the tour (served to small screens via <picture>).
  fs.mkdirSync(path.join(OUT, "tour", "m"), { recursive: true });
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: "light",
    locale: "he-IL",
  });
  const phonePage = await phone.newPage();
  for (const step of MOBILE_TOUR) {
    await step.capture(phonePage, BASE);
    await phonePage.screenshot({ path: path.join(OUT, "tour", `${step.file}.png`) });
    console.log(`[guides] tour/${step.file}.png`);
    if (step.after) await step.after(phonePage);
  }
  await phonePage.evaluate(() => document.activeElement?.blur());
  await phonePage.screenshot({ path: path.join(LANDING, "app-m.jpg"), type: "jpeg", quality: 82 });
  console.log("[guides] landing/app-m.jpg");
  await phone.close();
  await browser.close();
} finally {
  for (const server of servers) {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {
      // already gone
    }
  }
}
