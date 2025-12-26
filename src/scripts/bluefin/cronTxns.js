// src/scripts/cronBluefinTransactionSnapshots.js
// Cron job to run fetchBluefinTransactionSnapshots.js every 5 minutes

import cron from 'node-cron';
import { exec } from 'child_process';

function runScript() {

  exec('node src/scripts/bluefin/fetchTxns.js', (error, stdout, stderr) => {
    if (error) {
      console.error(`[CRON] Error: ${error.message}`);
      return;
    }
    if (stderr) {
      console.error(`[CRON] Stderr: ${stderr}`);
    }

  });
}

// Schedule to run every 1 hour using node-cron
cron.schedule('0 * * * *', runScript);

// Run immediately on start
runScript();
