'use client';
import React, { useEffect, useRef, useState } from "react";
import { createChart } from "lightweight-charts";

// Import utility functions
import { 
  createChartOptions, 
  createCandlestickSeriesOptions, 
  createVolumeSeriesOptions,
  createVolumePriceScaleOptions 
} from "../../utils/charts/chartConfig";

import {
  calculatePriceChange,
  generateVolumeData,
  getOHLCVData,
  formatVolumeDisplay
} from "../../utils/charts/chartData";

import {
  createResizeHandler,
  createResizeObserver,
  createCrosshairHandler,
  cleanupChart
} from "../../utils/charts/chartLifecycle";

import {
  TimeFrameSelector,
  IndicatorControls,
  DrawingToolsPanel,
  OHLCVInfo
} from "../../utils/charts/chartComponents";

import {
  createTimeframeHandler,
  createIndicatorToggler,
  createDrawingModeHandler,
  createChartClickHandler,
  createKeyboardHandler,
  attachKeyboardListeners,
  createVolumeToggler,
  createDrawingToolsClearer
} from "../../utils/charts/chartHandlers";

const CandlestickChart = ({ data }) => {
  const chartRef = useRef();
  const isDisposedRef = useRef(false);
  const [currentPrice, setCurrentPrice] = useState(null);
  const [priceChange, setPriceChange] = useState(null);
  const [priceChangePercent, setPriceChangePercent] = useState(0);
  const [selectedTimeframe, setSelectedTimeframe] = useState('1h');
  const [chartType, setChartType] = useState('candles');
  const [showIndicators, setShowIndicators] = useState(false);
  const [activeIndicators, setActiveIndicators] = useState({
    sma20: false,
    ema20: false,
    rsi: false,
    macd: false,
    bb: false
  });
  const [drawingMode, setDrawingMode] = useState('none');
  const [drawingTools, setDrawingTools] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState(null);
  const [showVolume, setShowVolume] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Create event handlers
  const handleTimeframeChange = createTimeframeHandler(setSelectedTimeframe, setIsLoading);
  const handleIndicatorToggle = createIndicatorToggler(setActiveIndicators);
  const handleDrawingModeChange = createDrawingModeHandler(setDrawingMode);
  const handleVolumeToggle = createVolumeToggler(setShowVolume);
  const handleClearDrawingTools = createDrawingToolsClearer(setDrawingTools);

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;

    // Reset disposal flag
    isDisposedRef.current = false;

    // Clear any existing chart instance
    if (chartRef.current) {
      chartRef.current.innerHTML = '';
    }

    // Calculate price change using utility function
    const { change, changePercent } = calculatePriceChange(data);
    const lastPrice = data[data.length - 1].close;
    setCurrentPrice(lastPrice);
    setPriceChange(change);
    setPriceChangePercent(changePercent);

    let chart = null;
    let handleResize = null;
    let resizeObserver = null;


    try {
      chart = createChart(chartRef.current, {
        ...createChartOptions(chartRef.current),
        timeScale: {
          ...((createChartOptions(chartRef.current) || {}).timeScale),
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 0,
          tickMarkFormatter: (time) => {
            // time is a business day or unix timestamp (seconds)
            const date = new Date((typeof time === 'object' && time.timestamp ? time.timestamp : time) * 1000);
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `${hours}:${minutes}`;
          }
        }
      });

      let mainSeries;
      if (chartType === 'candles') {
        mainSeries = chart.addCandlestickSeries(createCandlestickSeriesOptions());
        mainSeries.setData(data);
        chart.timeScale().fitContent();
      } else {
        mainSeries = chart.addLineSeries({ color: '#6366f1', lineWidth: 2 });
        mainSeries.setData(data.map(d => ({ time: d.time, value: d.close })));
        chart.timeScale().fitContent();
      }

      // Enhanced volume data
      const volumeData = generateVolumeData(data);
      // Add volume series
      const volumeSeries = chart.addHistogramSeries(createVolumeSeriesOptions());
      // Configure volume price scale
      chart.priceScale('volume').applyOptions(createVolumePriceScaleOptions());
      volumeSeries.setData(volumeData);

      // Set initial price change
      if (data.length > 0) {
        const { change, changePercent } = calculatePriceChange(data);
        setPriceChange(change);
        setPriceChangePercent(changePercent);
      }

      // Crosshair move handler
      chart.subscribeCrosshairMove(createCrosshairHandler(mainSeries, setCurrentPrice, isDisposedRef));

      // Setup resize handling
      handleResize = createResizeHandler(chart, chartRef, isDisposedRef);
      resizeObserver = createResizeObserver(chart, chartRef, isDisposedRef);
      if (resizeObserver && chartRef.current) {
        resizeObserver.observe(chartRef.current);
      }
      window.addEventListener("resize", handleResize);

      setTimeout(() => {
        if (!isDisposedRef.current && chart && !chart._isDisposed) {
          chart.timeScale().fitContent();
        }
      }, 100);

    } catch (error) {
      console.warn('Chart creation failed:', error);
    }

    return () => {
      isDisposedRef.current = true;
      return cleanupChart(chart, handleResize, resizeObserver)();
    };
  }, [data, chartType]);

  const timeframes = ['5m', '15m', '1h', '4h', '1d', '1w'];
  
  const indicators = [
    { name: 'MA', label: 'Moving Average', color: '#fbbf24' },
    { name: 'EMA', label: 'Exponential MA', color: '#60a5fa' },
    { name: 'BB', label: 'Bollinger Bands', color: '#a78bfa' },
    { name: 'RSI', label: 'RSI', color: '#34d399' },
    { name: 'MACD', label: 'MACD', color: '#f87171' },
    { name: 'VOL', label: 'Volume', color: '#8b5cf6' }
  ];

  const drawingToolOptions = [
    { name: 'line', label: 'Trend Line' },
    { name: 'rect', label: 'Rectangle' },
    { name: 'circle', label: 'Circle' },
    { name: 'arrow', label: 'Arrow' },
    { name: 'text', label: 'Text' },
    { name: 'fib', label: 'Fibonacci' }
  ];

  const toggleIndicator = (indicator) => {
    setActiveIndicators(prev => ({
      ...prev,
      [indicator]: !prev[indicator]
    }));
  };

  return (
    <div style={{ 
      backgroundColor: "rgba(10,10,10,1)",
      height: "100%", 
      width: "100%",
      maxWidth: "100%",
      position: "relative",
      border: "1px solid rgba(255, 255, 255, 0.128)",
      borderRadius: "12px",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      boxSizing: "border-box"
    }}>
      {/* DEXScreener-style Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 20px",
        borderBottom: "1px solid rgba(0, 0, 0, 1)",
        backgroundColor: "rgba(10,10,10,255)",
        backdropFilter: "blur(10px)",
        flexShrink: 0
      }}>
        {/* Left side controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          {/* Timeframe selector */}
          <div style={{ 
            display: "flex", 
            background: "rgba(10,10,10,1)", 
            borderRadius: "8px", 
            padding: "3px",
            border: "1px solid rgba(255, 255, 255, 0.08)"
          }}>
            {timeframes.map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                style={{
                  padding: "8px 12px",
                  fontSize: "12px",
                  fontWeight: "600",
                  fontFamily: "Dex",
                  border: "none",
                  borderRadius: "6px",
                  background: selectedTimeframe === timeframe ? "#6366f1" : "transparent",
                  color: selectedTimeframe === timeframe ? "#ffffff" : "#9ca3af",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  minWidth: "36px"
                }}
                onMouseEnter={(e) => {
                  if (selectedTimeframe !== timeframe) {
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                    e.target.style.color = "#ffffff";
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedTimeframe !== timeframe) {
                    e.target.style.background = "transparent";
                    e.target.style.color = "#9ca3af";
                  }
                }}
              >
                {timeframe}
              </button>
            ))}
          </div>

          {/* Chart type toggle */}
          <div style={{ 
            display: "flex", 
            background: "rgba(10,10,10,1)", 
            borderRadius: "8px", 
            padding: "3px",
            border: "1px solid rgba(255, 255, 255, 0.08)"
          }}>
            <button 
              onClick={() => setChartType('candles')}
              style={{
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: "600",
                fontFamily: "Dex",
                border: "none",
                borderRadius: "6px",
                background: chartType === 'candles' ? "#6366f1" : "transparent",
                color: chartType === 'candles' ? "#ffffff" : "#9ca3af",
                cursor: "pointer"
              }}
            >
              Candles
            </button>
            <button 
              onClick={() => setChartType('line')}
              style={{
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: "600",
                fontFamily: "Dex",
                border: "none",
                borderRadius: "6px",
                background: chartType === 'line' ? "#6366f1" : "transparent",
                color: chartType === 'line' ? "#ffffff" : "#9ca3af",
                cursor: "pointer"
              }}
            >
              Line
            </button>
          </div>

          {/* Indicators button */}
          <button 
            onClick={() => setShowIndicators(!showIndicators)}
            style={{
              padding: "8px 14px",
              fontSize: "12px",
              fontWeight: "500",
              fontFamily: "Dex",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "8px",
              background: showIndicators ? "rgba(99, 102, 241, 0.2)" : "rgba(10,10,10,1)",
              color: showIndicators ? "#ffffff" : "#9ca3af",
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
          >
            Indicators
          </button>
        </div>

        {/* Right side controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {[
            { name: "line", tooltip: "Drawing Tools" },
            { name: "settings", tooltip: "Settings" },
            { name: "fullscreen", tooltip: "Fullscreen" }
          ].map((tool, index) => (
            <button 
              key={index}
              title={tool.tooltip}
              style={{
                padding: "8px",
                fontSize: "12px",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "8px",
                background: "rgba(10,10,10,1)",
                color: "#9ca3af",
                cursor: "pointer",
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(255, 255, 255, 0.05)";
                e.target.style.color = "#ffffff";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "rgba(10,10,10,1)";
                e.target.style.color = "#9ca3af";
              }}
            >
              {tool.name === 'line' && '⟋'}
              {tool.name === 'settings' && '⚙'}
              {tool.name === 'fullscreen' && '⛶'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart Area */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Left Sidebar - Indicators & Tools */}
        <div style={{
          width: showIndicators ? "240px" : "0px",
          background: "rgba(10,10,10,1)",
          borderRight: showIndicators ? "1px solid rgba(255, 255, 255, 0.06)" : "none",
          transition: "width 0.3s ease",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column"
        }}>
          {showIndicators && (
            <div style={{
              height: "100%",
              overflowY: "auto",
              overflowX: "hidden",
              display: "flex",
              flexDirection: "column"
            }}>
              {/* Indicators Section */}
              <div style={{ padding: "16px", borderBottom: "1px solid rgba(255, 255, 255, 0.06)" }}>
                <h3 style={{ 
                  color: "#ffffff", 
                  fontSize: "14px", 
                  fontWeight: "600", 
                  fontFamily: "Dex",
                  marginBottom: "12px",
                  margin: "0 0 12px 0"
                }}>
                  Indicators
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {indicators.map((indicator) => (
                    <div key={indicator.name} style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      background: activeIndicators[indicator.name] ? "rgba(99, 102, 241, 0.1)" : "transparent",
                      border: `1px solid ${activeIndicators[indicator.name] ? "rgba(99, 102, 241, 0.3)" : "rgba(255, 255, 255, 0.06)"}`,
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                    onClick={() => toggleIndicator(indicator.name)}
                    onMouseEnter={(e) => {
                      if (!activeIndicators[indicator.name]) {
                        e.target.style.background = "rgba(255, 255, 255, 0.05)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!activeIndicators[indicator.name]) {
                        e.target.style.background = "transparent";
                      }
                    }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          background: indicator.color
                        }} />
                        <span style={{ 
                          color: "#ffffff", 
                          fontSize: "12px", 
                          fontWeight: "500",
                          fontFamily: "Dex"
                        }}>
                          {indicator.label}
                        </span>
                      </div>
                      <span style={{ 
                        color: "#9ca3af", 
                        fontSize: "11px",
                        fontWeight: "600",
                        fontFamily: "Dex"
                      }}>
                        {indicator.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Drawing Tools Section */}
              <div style={{ padding: "16px" }}>
                <h3 style={{ 
                  color: "#ffffff", 
                  fontSize: "14px", 
                  fontWeight: "600", 
                  fontFamily: "Dex",
                  marginBottom: "12px",
                  margin: "0 0 12px 0"
                }}>
                  Drawing Tools
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {drawingToolOptions.map((tool) => (
                    <button key={tool.name} style={{
                      padding: "12px 8px",
                      fontSize: "12px",
                      fontWeight: "500",
                      fontFamily: "Dex",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                      borderRadius: "6px",
                      background: "transparent",
                      color: "#9ca3af",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      textAlign: "center"
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = "rgba(255, 255, 255, 0.05)";
                      e.target.style.color = "#ffffff";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = "transparent";
                      e.target.style.color = "#9ca3af";
                    }}
                    >
                      {tool.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chart Content Area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          {/* OHLCV Info Bar */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            padding: "12px 20px",
            background: "rgba(10,10,10,1)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
            fontSize: "13px",
            backdropFilter: "blur(5px)",
            flexShrink: 0
          }}>
            {[
              { label: "O", value: data?.[data.length - 1]?.open, color: "#ffffff" },
              { label: "H", value: data?.[data.length - 1]?.high, color: "#22c55e" },
              { label: "L", value: data?.[data.length - 1]?.low, color: "#ef4444" },
              { label: "C", value: currentPrice, color: priceChange >= 0 ? "#22c55e" : "#ef4444" }
            ].map((item, index) => (
              <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ 
                  color: "#6b7280", 
                  fontWeight: "600",
                  fontFamily: "Dex",
                  fontSize: "11px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px"
                }}>
                  {item.label}
                </span>
                <span style={{ 
                  color: item.color, 
                  fontWeight: "200",
                  fontFamily: "Dex",
                  fontSize: "13px"
                }}>
                  {(typeof item.value === 'number' && isFinite(item.value)) ? item.value.toFixed(6) : '0.000000'}
                </span>
              </div>
            ))}
            
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ 
                color: "#6b7280", 
                fontWeight: "600",
                fontFamily: "Dex",
                fontSize: "11px",
                textTransform: "uppercase",
                letterSpacing: "0.5px"
              }}>
                VOL
              </span>
              <span style={{ 
                color: "#8b5cf6", 
                fontWeight: "200",
                fontFamily: "Dex",
                fontSize: "13px"
              }}>
                {formatVolumeDisplay(data?.[data.length - 1]?.volume)}
              </span>
            </div>

            {/* Price change indicator */}
            {(priceChange !== null && typeof priceChange === 'number' && isFinite(priceChange)) && (
              <div style={{ 
                marginLeft: "auto",
                display: "flex", 
                alignItems: "center", 
                gap: "8px",
                padding: "6px 12px",
                background: priceChange >= 0 ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                border: `1px solid ${priceChange >= 0 ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)"}`,
                borderRadius: "8px"
              }}>
                <span style={{ 
                  color: priceChange >= 0 ? "#22c55e" : "#ef4444", 
                  fontWeight: "400",
                  fontFamily: "Dex",
                  fontSize: "13px"
                }}>
                  {priceChange >= 0 ? "+" : ""}{priceChange.toFixed(2)}%
                </span>
              </div>
            )}
          </div>
          
          {/* Chart Container */}
          <div
            ref={chartRef}
            style={{
              flex: 1,
              background: "rgba(10,10,10,1)", // correct blue.975
              position: "relative",
              minHeight: 0,
              maxWidth: "100%",
              overflow: "hidden",
              padding: "0 8px 16px 8px"
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default CandlestickChart;