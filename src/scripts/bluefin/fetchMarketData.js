import { BluefinClient, Networks } from "@bluefin-exchange/bluefin-v2-client";
import fs from "fs";

async function main() {
  // Use your real seed phrase or private key here
  const seedPhrase = process.env.BLUEFIN_SEED || "trigger swim reunion gate hen black real deer light nature trial dust";
  const client = new BluefinClient(
    true,
    Networks.PRODUCTION_SUI, // or TESTNET_SUI
    seedPhrase,
    "ED25519"
  );
  await client.init();


  // Fetch market data
  const resp = await client.getMarketData();
  const markets = resp.data;


  // Save to file for inspection
  fs.writeFileSync("bluefin_markets.json", JSON.stringify(markets, null, 2));
}

main().catch(console.error);
