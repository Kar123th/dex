// src/scripts/cronBluefinPriceSnapshots.js
// Cron job to run fetchBluefinPriceSnapshots.js every 5 minutes

import cron from 'node-cron';
import { exec } from 'child_process';

function runScript() {

  exec('node src/scripts/bluefin/fetchPrices.js', (error, stdout, stderr) => {
    if (error) {
      console.error(`[CRON] Error: ${error.message}`);
      return;
    }
    if (stderr) {
      console.error(`[CRON] Stderr: ${stderr}`);
    }

  });
}

// Schedule to run every 5 minutes using node-cron
cron.schedule('*/5 * * * *', runScript);

// Run immediately on start
runScript();
