
import { BluefinClient, Networks } from "@bluefin-exchange/bluefin-v2-client";
import fs from "fs";

async function fetchCandlesForSymbol(symbol, interval = "5m", hours = 6) {
  const seedPhrase = process.env.BLUEFIN_SEED || "trigger swim reunion gate hen black real deer light nature trial dust";
  const client = new BluefinClient(
    true,
    Networks.PRODUCTION_SUI,
    seedPhrase,
    "ED25519"
  );
  await client.init();

  const now = Date.now();
  const startTime = now - hours * 60 * 60 * 1000;

  const resp = await client.getMarketCandleStickData({
    symbol,
    interval,
    startTime,
    endTime: now,
    limit: hours * 60 / 5 // 5m candles
  });

  const outFile = `bluefin_${symbol.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${interval}_candles.json`;
  fs.writeFileSync(outFile, JSON.stringify(resp.data, null, 2));

}

async function main() {
  // Try with USDC-PERP
  await fetchCandlesForSymbol("WAL-PERP", "5m", 6);
}

main().catch(console.error);
