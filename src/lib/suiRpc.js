// Sui JSON-RPC client using your GetBlock access token
import axios from 'axios';

const SUI_RPC_URL = 'https://go.getblock.io/ced280640efa4ad98115e6e544e1dbaa';

export async function getSuiObjects(address) {
  const payload = {
    jsonrpc: "2.0",
    id: 1,
    method: "sui_getObjectsOwnedByAddress",
    params: [address]
  };

  const response = await axios.post(SUI_RPC_URL, payload, {
    headers: {
      'Content-Type': 'application/json'
    }
  });

  return response.data.result;
}

// Example usage (in your backend):
// const objects = await getSuiObjects('0x...');
// console.log(objects);
