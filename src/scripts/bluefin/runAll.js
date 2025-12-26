// Run all Bluefin backend services in order
// 1. Start WebSocket server
// 2. Run pool fetcher
// 3. Run cron price snapshot
// 4. Run cron transaction snapshot

import { spawn } from 'child_process';
import path from 'path';

function runScript(scriptPath, args = [], options = {}) {
  const proc = spawn('node', [scriptPath, ...args], {
    stdio: 'inherit',
    ...options,
  });
  return proc;
}


import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Run cron price snapshot (absolute path)
const priceScript = path.resolve(__dirname, 'cronPrices.js');

runScript(priceScript);

// 2. Run cron transaction snapshot (absolute path)
const txScript = path.resolve(__dirname, 'cronTxns.js');

runScript(txScript);


