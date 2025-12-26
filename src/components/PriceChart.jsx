'use client';

/**
 * MORALIS CHART WIDGET - NO LONGER IN USE FOR SOLANA
 * This component has been replaced with TradingView chart for all chains including Solana.
 * Keeping this code for reference purposes.
 * See: src/app/components/TradingViewChart.jsx for the current implementation.
 */

import { useEffect, useRef, useState } from 'react';
import { Box, Text } from '@chakra-ui/react';
import CandlestickChart from '@/app/components/CandlestickChart';

const PRICE_CHART_ID = 'price-chart-widget-container';

export const PriceChartWidget = ({ pairAddress }) => {
  const containerRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let retryCount = 0;
    const maxRetries = 10;
    let retryTimeout;
    let frameCheckTimeout;

    const tryCreateWidget = () => {
      try {
        if (typeof window.createMyWidget === 'function') {
          // Try to initialize the Moralis widget
          window.createMyWidget(PRICE_CHART_ID, {
            autoSize: true,
            chainId: 'solana',
            pairAddress: pairAddress,
            // keep apiKey server-side in lib/moralis if possible; included here per your request
            apiKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IjNmNGI2Yjg4LTE1NTYtNGFjNy05YzRkLWU0NGYwMWQ1NDAxOCIsIm9yZ0lkIjoiNDcwMzY3IiwidXNlcklkIjoiNDgzODgwIiwidHlwZUlkIjoiODIxMDc4ZjktZWI4Yy00MzhjLWIxMmEtOWE5ZTJhM2JjOWJmIiwidHlwZSI6IlBST0pFQ1QiLCJpYXQiOjE3NTc2NTM4MDIsImV4cCI6NDkxMzQxMzgwMn0.4Cro4c6tPW0pTthkf5mfoDQI9GvPTARY5negCv_KpYg',
            showHoldersChart: false,
            defaultInterval: '5',
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'Etc/UTC',
            theme: 'moralis',
            locale: 'en',
            showCurrencyToggle: true,
            currency: 'usd',
            hideLeftToolbar: false,
            hideTopToolbar: false,
            hideBottomToolbar: false,
          });
        } else if (retryCount < maxRetries) {
          retryCount++;
          retryTimeout = setTimeout(tryCreateWidget, 300);
        } else {
          console.warn('Moralis widget function not available after retries');
          setFailed(true);
        }
      } catch (err) {
        console.error('Error while creating Moralis widget:', err);
        setFailed(true);
      }
    };

    const onScriptError = () => {
      console.error('Failed to load the Moralis chart widget script');
      setFailed(true);
    };

    // Add script if not present
    if (!document.getElementById('moralis-chart-widget')) {
      const script = document.createElement('script');
      script.id = 'moralis-chart-widget';
      script.src = 'https://moralis.com/static/embed/chart.js';
      script.type = 'text/javascript';
      script.async = true;
      script.onload = tryCreateWidget;
      script.onerror = onScriptError;
      document.body.appendChild(script);
    } else {
      tryCreateWidget();
    }

    // If widget injects iframe but it's refused, we may not see it. Check after a short delay.
    frameCheckTimeout = setTimeout(() => {
      const iframe = document.querySelector(`#${PRICE_CHART_ID} iframe`);
      if (!iframe) {
        // No iframe found — could be blocked (refused to connect)
        console.warn('Moralis iframe not found; falling back to local chart');
        setFailed(true);
      } else {
        // try to attach error handler (may not fire for cross-origin blocks)
        iframe.onerror = () => {
          console.warn('Moralis iframe reported error');
          setFailed(true);
        };
      }
    }, 2500);

    return () => {
      if (retryTimeout) clearTimeout(retryTimeout);
      if (frameCheckTimeout) clearTimeout(frameCheckTimeout);
    };
  }, [pairAddress]);

  // If Moralis widget failed (refused to connect / blocked), show local chart fallback
  if (failed) {
    return (
      <div style={{ width: '100%', height: '100%' }}>
        <Box height="100%" w="100%">
          <Text color="whiteAlpha.700" mb={2}>Moralis widget blocked or refused connection — showing local chart fallback.</Text>
          <CandlestickChart data={[]} />
        </Box>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <div id={PRICE_CHART_ID} ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};