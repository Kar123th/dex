// Run all fetch pools scripts (Bluefin, Cetus, Turbos) one time

async function runAllFetchPools() {
  try {

    await import('./bluefin/fetchPools.js');

    await import('./cetus/fetchPools.js');

    await import('./turbos/fetchPools.js');

  } catch (err) {
    console.error('Error running fetch pools scripts:', err);
  }
}

runAllFetchPools();
