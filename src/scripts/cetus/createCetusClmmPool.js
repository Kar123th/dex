// Script to create a Cetus CLMM pool with initial liquidity
// Usage: node createCetusClmmPool.js

import BN from 'bn.js';
import { ClmmPoolUtil, initCetusSDK, TickMath } from '@cetusprotocol/cetus-sui-clmm-sdk';
import { SuiClient } from '@mysten/sui/client';

// --- CONFIG ---
const NETWORK = 'mainnet';
const COIN_TYPE_A = '0x3cfe7b9f6106808a8178ebd2d5ae6656cd0ccec15d33e63fd857c180bde8da75::coin::CetusUSDT';
const COIN_TYPE_B = '0x3cfe7b9f6106808a8178ebd2d5ae6656cd0ccec15d33e63fd857c180bde8da75::coin::CetusUSDC';
const TICK_SPACING = 2; // adjust as needed
const INITIAL_PRICE = 1.2; // set initial price for pool
const FIX_COIN_AMOUNT = new BN(200); // initial liquidity amount
const FIX_AMOUNT_A = true; // true: fix coinA amount, false: fix coinB amount
const SLIPPAGE = 0.05; // 5% slippage
const URI = '';

// --- MAIN ---
async function main() {
  // Initialize SDK and Sui client
  const sdk = initCetusSDK({ network: NETWORK });
  const suiClient = new SuiClient({ network: NETWORK });

  // TODO: Set up signer/keypair
  // const signer = ...
  // sdk.senderAddress = signer.getPublicKey().toSuiAddress();

  // Calculate sqrt price
  const initialize_sqrt_price = TickMath.priceToSqrtPriceX64(INITIAL_PRICE, 6, 6).toString();
  const current_tick_index = TickMath.sqrtPriceX64ToTickIndex(new BN(initialize_sqrt_price));

  // Build tick range
  const tick_lower = TickMath.getPrevInitializableTickIndex(current_tick_index, TICK_SPACING);
  const tick_upper = TickMath.getNextInitializableTickIndex(current_tick_index, TICK_SPACING);

  // Estimate liquidity and token amounts
  const cur_sqrt_price = new BN(initialize_sqrt_price);
  const liquidityInput = ClmmPoolUtil.estLiquidityAndcoinAmountFromOneAmounts(
    tick_lower,
    tick_upper,
    FIX_COIN_AMOUNT,
    FIX_AMOUNT_A,
    true,
    SLIPPAGE,
    cur_sqrt_price
  );
  const amount_a = FIX_AMOUNT_A ? FIX_COIN_AMOUNT.toNumber() : liquidityInput.tokenMaxA.toNumber();
  const amount_b = FIX_AMOUNT_A ? liquidityInput.tokenMaxB.toNumber() : FIX_COIN_AMOUNT.toNumber();

  // Get coin metadata IDs
  const coinMetadataA = await suiClient.getCoinMetadata({ coinType: COIN_TYPE_A });
  const coinMetadataB = await suiClient.getCoinMetadata({ coinType: COIN_TYPE_B });
  const coinMetadataAID = coinMetadataA.id;
  const coinMetadataBID = coinMetadataB.id;

  // Build createPool payload
  const createPoolPayload = sdk.Pool.createPoolTransactionPayload({
    coinTypeA: COIN_TYPE_A,
    coinTypeB: COIN_TYPE_B,
    tick_spacing: TICK_SPACING,
    initialize_sqrt_price,
    uri: URI,
    amount_a,
    amount_b,
    fix_amount_a: FIX_AMOUNT_A,
    tick_lower,
    tick_upper,
    metadata_a: coinMetadataAID,
    metadata_b: coinMetadataBID,
  });

  // TODO: Send transaction using signer
  // const res = await sendTransaction(signer, createPoolPayload, true);
  // console.log('Create pool result:', res);


}

main().catch(console.error);
