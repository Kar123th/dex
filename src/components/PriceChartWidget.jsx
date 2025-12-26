'use client';

/**
 * MORALIS CHART WIDGET - NO LONGER IN USE FOR SOLANA
 * This component has been replaced with TradingView chart for all chains including Solana.
 * Keeping this code for reference purposes.
 * See: src/app/components/TradingViewChart.jsx for the current implementation.
 */

import { useEffect, useRef } from 'react';
import { initMoralis } from '@/lib/moralis';

const PRICE_CHART_ID = 'price-chart-widget-container';

export const PriceChartWidget = ({ pairAddress }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let retryCount = 0;
    const maxRetries = 10;
    let retryTimeout;

    const loadWidget = async () => {
      try {
        await initMoralis();

        if (typeof window.Moralis?.DexChart?.createWidget === 'function') {
          window.Moralis.DexChart.createWidget(PRICE_CHART_ID, {
            autoSize: true,
            chainId: 'solana',
            pairAddress: pairAddress,
            showHoldersChart: true,
            defaultInterval: '1D',
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'Etc/UTC',
            theme: 'dark',
            locale: 'en',
            showCurrencyToggle: true,
            currency: 'usd',
            hideLeftToolbar: false,
            hideTopToolbar: false,
            hideBottomToolbar: false
          });
        } else if (retryCount < maxRetries) {
          retryCount++;
          retryTimeout = setTimeout(loadWidget, 1000);
        } else {
          console.error('Moralis DexChart widget not available after multiple retries');
        }
      } catch (error) {
        console.error('Error initializing Moralis:', error);
      }
    };

    loadWidget();

    return () => {
      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }
      // Clean up the container
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [pairAddress]);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <div
        id={PRICE_CHART_ID}
        ref={containerRef}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
};