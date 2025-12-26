'use client';

import React, { useEffect, useRef } from 'react';
import { Box, Spinner, Center } from '@chakra-ui/react';

const TradingViewChart = ({ pairAddress, symbol = 'SUI/USDC' }) => {
    const containerRef = useRef(null);
    const widgetRef = useRef(null);

    useEffect(() => {
        if (!containerRef.current) return;

        // Clear previous widget if exists
        if (widgetRef.current) {
            try {
                widgetRef.current.remove();
            } catch (e) {
                console.error('Error removing widget:', e);
            }
        }

        // Parse symbol to get base and quote
        const [baseSymbol, quoteSymbol] = symbol.split('/');

        // Map common symbols to TradingView format (exchange:symbol)
        const getTradingViewSymbol = (base, quote) => {
            const normalizedBase = base?.toUpperCase() || 'BTC';
            const normalizedQuote = quote?.toUpperCase() || 'USDT';

            // Map of common crypto symbols to their TradingView equivalents
            const symbolMap = {
                'SOL': 'BINANCE:SOLUSDT',
                'SUI': 'BINANCE:SUIUSDT',
                'BTC': 'BINANCE:BTCUSDT',
                'ETH': 'BINANCE:ETHUSDT',
                'BNB': 'BINANCE:BNBUSDT',
                'JUP': 'BINANCE:JUPUSDT',
                'BONK': 'BINANCE:BONKUSDT',
                'WIF': 'BINANCE:WIFUSDT',
                'POPCAT': 'MEXC:POPCATUSDT',
                'BOME': 'BINANCE:BOMEUSDT',
                'PYTH': 'BINANCE:PYTHUSDT',
                'RAY': 'BINANCE:RAYUSDT',
                'ORCA': 'BINANCE:ORCAUSDT',
            };

            // Check if we have a direct mapping
            if (symbolMap[normalizedBase]) {
                return symbolMap[normalizedBase];
            }

            // Try to construct a Binance pair
            return `BINANCE:${normalizedBase}${normalizedQuote}`;
        };

        const tradingViewSymbol = getTradingViewSymbol(baseSymbol, quoteSymbol);

        // Load TradingView widget script
        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.type = 'text/javascript';

        script.onload = () => {
            if (window.TradingView) {
                try {
                    const widget = new window.TradingView.widget({
                        width: '100%',
                        height: '100%',
                        symbol: tradingViewSymbol,
                        interval: '60',
                        timezone: 'Etc/UTC',
                        theme: 'dark',
                        style: '1',
                        locale: 'en',
                        toolbar_bg: '#0a0a0a',
                        enable_publishing: false,
                        hide_side_toolbar: false,
                        hide_top_toolbar: true,
                        hide_legend: false,
                        allow_symbol_change: true, // Allow users to change symbol if needed
                        container_id: containerRef.current.id,
                        studies: [],
                        disabled_features: [
                            'use_localstorage_for_settings',
                            'header_widget',
                            'header_symbol_search',
                            'header_screenshot',
                            'header_undo_redo',
                            'header_compare',
                            'header_saveload',
                            'header_chart_type',
                            'header_settings',
                            'header_indicators',
                            'header_fullscreen_button',
                            'timeframes_toolbar',
                        ],
                        enabled_features: [
                            'study_templates',
                            'side_toolbar_in_fullscreen_mode',
                        ],
                        loading_screen: {
                            backgroundColor: '#0a0a0a',
                            foregroundColor: '#3b82f6',
                        },
                        overrides: {
                            'paneProperties.background': '#0a0a0a',
                            'paneProperties.backgroundType': 'solid',
                            'mainSeriesProperties.candleStyle.upColor': '#22c55e',
                            'mainSeriesProperties.candleStyle.downColor': '#ef4444',
                            'mainSeriesProperties.candleStyle.borderUpColor': '#22c55e',
                            'mainSeriesProperties.candleStyle.borderDownColor': '#ef4444',
                            'mainSeriesProperties.candleStyle.wickUpColor': '#22c55e',
                            'mainSeriesProperties.candleStyle.wickDownColor': '#ef4444',
                        },
                    });

                    widgetRef.current = widget;
                } catch (e) {
                    console.error('Error creating TradingView widget:', e);
                }
            }
        };

        script.onerror = () => {
            console.error('Failed to load TradingView library');
        };

        document.head.appendChild(script);

        return () => {
            try {
                if (script.parentNode) {
                    script.parentNode.removeChild(script);
                }
            } catch (e) {
                console.error('Error removing script:', e);
            }
        };
    }, [symbol, pairAddress]);

    return (
        <Box
            width="100%"
            height="100%"
            bg="#0a0a0a"
            position="relative"
        >
            <div
                id="tradingview-widget-container"
                ref={containerRef}
                style={{
                    width: '100%',
                    height: '100%',
                }}
            >
                <Center height="100%">
                    <Spinner color="blue.400" size="lg" thickness="4px" />
                </Center>
            </div>

            {/* TradingView Attribution */}
            <style>{`
        #tradingview-widget-container {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
        }
        #tradingview-widget-container iframe {
          width: 100% !important;
          height: 100% !important;
        }
            
        /* Mobile-specific: Reduce height to prevent date/number cutoff at bottom */
        @media (max-width: 768px) {
          #tradingview-widget-container iframe {
            height: 95% !important;
            max-height: calc(100% - 30px) !important;
          }
        }
      `}</style>
        </Box>
    );
};

export default TradingViewChart;
