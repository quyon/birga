// Chrome location for the puppeteer scripts; override with CHROME=/path/to/chrome
import { existsSync } from 'node:fs';
export function chromePath() {
  const list = [process.env.CHROME, '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
  return list.find(p => p && existsSync(p)) || '/usr/bin/google-chrome';
}
