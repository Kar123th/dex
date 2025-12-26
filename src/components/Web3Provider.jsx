"use client";

import { getDefaultConfig, RainbowKitProvider, RainbowKitAuthenticationProvider, createAuthenticationAdapter, darkTheme } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { mainnet, polygon, optimism, arbitrum, base } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { createSiweMessage } from 'viem/siwe';
import { useState, useEffect } from 'react';

const config = getDefaultConfig({
  appName: 'DEXTRACKER',
  projectId: 'YOUR_PROJECT_ID', // Replace with your WalletConnect project ID
  chains: [mainnet, polygon, optimism, arbitrum, base],
  ssr: true,
});

const queryClient = new QueryClient();

const authenticationAdapter = createAuthenticationAdapter({
  getNonce: async () => {
    const response = await fetch('/api/nonce');
    return await response.text();
  },

  createMessage: ({ nonce, address, chainId }) => {
    return createSiweMessage({
      domain: typeof window !== 'undefined' ? window.location.host : 'dextracker.com',
      address,
      statement: 'Sign in with Ethereum to DEXTRACKER.',
      uri: typeof window !== 'undefined' ? window.location.origin : 'https://dextracker.com',
      version: '1',
      chainId,
      nonce,
    });
  },

  verify: async ({ message, signature }) => {
    const verifyRes = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, signature }),
    });

    const success = verifyRes.ok;
    if (success) {
      // Extract address from SIWE message
      const addressMatch = message.match(/wants you to sign in with your Ethereum account:\n(0x[a-fA-F0-9]+)\n/);
      if (addressMatch) {
        localStorage.setItem('siwe-signed', addressMatch[1]);
      }
    }
    return success;
  },

  signOut: async () => {
    await fetch('/api/logout', { method: 'POST' });
    localStorage.removeItem('siwe-signed');
  },
});

export default function Web3Provider({ children }) {
  const [authStatus, setAuthStatus] = useState('loading');

  useEffect(() => {
    const signed = localStorage.getItem('siwe-signed');
    setAuthStatus(signed ? 'authenticated' : 'unauthenticated');
  }, []);

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitAuthenticationProvider
          adapter={authenticationAdapter}
          status={authStatus}
        >
          <RainbowKitProvider 
            theme={darkTheme({ 
              accentColor: '#8B5CF6',
              accentColorForeground: 'white',
              borderRadius: 'medium',
            })}
            modalSize="compact"
          >
            {children}
          </RainbowKitProvider>
        </RainbowKitAuthenticationProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}