/**
 * Cross-platform browser detection for the verify/screenshot scripts.
 * Uses whatever Chromium-family browser the machine already has (no
 * download). Override with MARQUE_BROWSER=/path/to/browser if needed.
 */
import { existsSync } from "node:fs";

const CANDIDATES = {
  linux: [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
    "/usr/bin/microsoft-edge-stable",
    "/usr/bin/brave-browser",
    "/snap/bin/chromium",
  ],
  darwin: [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  ],
  win32: [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ],
};

export function findBrowser() {
  const override = process.env.MARQUE_BROWSER;
  if (override) {
    if (existsSync(override)) return override;
    throw new Error(`MARQUE_BROWSER points to a missing file: ${override}`);
  }
  const candidates = CANDIDATES[process.platform] ?? CANDIDATES.linux;
  const found = candidates.find((path) => existsSync(path));
  if (!found) {
    throw new Error(
      "No Chrome/Chromium/Edge install found. Install one, or set MARQUE_BROWSER=/path/to/browser"
    );
  }
  return found;
}
