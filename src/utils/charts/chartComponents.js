// Chart UI component utilities
export const TimeFrameSelector = ({ activeTimeframe, onTimeframeChange }) => (
  <div style={{ display: "flex", gap: "5px", marginBottom: "10px" }}>
    {["1m", "5m", "15m", "1h", "4h", "1d"].map((tf) => (
      <button
        key={tf}
        onClick={() => onTimeframeChange(tf)}
        style={{
          padding: "4px 8px",
          backgroundColor: activeTimeframe === tf ? "rgba(33, 150, 243, 0.2)" : "transparent",
          border: "1px solid rgba(50, 50, 50, 0.3)",
          borderRadius: "4px",
          color: "#fff",
          fontSize: "12px",
          cursor: "pointer",
          fontFamily: "Dex"
        }}
      >
        {tf}
      </button>
    ))}
  </div>
);

export const IndicatorControls = ({ indicators, onToggleIndicator }) => (
  <div style={{ marginBottom: "10px" }}>
    <div style={{ marginBottom: "8px", fontSize: "14px", color: "#fff", fontFamily: "Dex" }}>
      Indicators
    </div>
    {Object.entries(indicators).map(([key, value]) => (
      <div key={key} style={{ marginBottom: "4px" }}>
        <label style={{ display: "flex", alignItems: "center", color: "#fff", fontSize: "12px", fontFamily: "Dex" }}>
          <input
            type="checkbox"
            checked={value}
            onChange={() => onToggleIndicator(key)}
            style={{ marginRight: "8px" }}
          />
          {key === 'sma20' ? 'SMA 20' : 
           key === 'ema20' ? 'EMA 20' : 
           key === 'rsi' ? 'RSI' : 
           key === 'macd' ? 'MACD' : 
           key === 'bb' ? 'Bollinger Bands' : key}
        </label>
      </div>
    ))}
  </div>
);

export const DrawingToolsPanel = ({ drawingMode, onDrawingModeChange }) => (
  <div style={{ marginBottom: "10px" }}>
    <div style={{ marginBottom: "8px", fontSize: "14px", color: "#fff", fontFamily: "Dex" }}>
      Drawing Tools
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      {[
        { key: "none", label: "None" },
        { key: "trendline", label: "Trend Line" },
        { key: "horizontal", label: "Horizontal Line" },
        { key: "vertical", label: "Vertical Line" },
        { key: "rectangle", label: "Rectangle" },
        { key: "arrow", label: "Arrow" },
        { key: "text", label: "Text" }
      ].map(({ key, label }) => (
        <button
          key={key}
          onClick={() => onDrawingModeChange(key)}
          style={{
            padding: "6px 10px",
            backgroundColor: drawingMode === key ? "rgba(33, 150, 243, 0.2)" : "rgba(30, 30, 30, 0.5)",
            border: "1px solid rgba(50, 50, 50, 0.3)",
            borderRadius: "4px",
            color: "#fff",
            fontSize: "12px",
            cursor: "pointer",
            textAlign: "left",
            fontFamily: "Dex"
          }}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

export const OHLCVInfo = ({ currentPrice, volume, high, low, open, priceChange, priceChangePercent }) => (
  <div
    style={{
      position: "absolute",
      top: "10px",
      left: "10px",
      backgroundColor: "rgba(10, 10, 10, 0.9)",
      padding: "10px",
      borderRadius: "6px",
      fontSize: "13px",
      color: "#fff",
      zIndex: 1000,
      border: "1px solid rgba(50, 50, 50, 0.3)",
      fontFamily: "Dex"
    }}
  >
    <div style={{ marginBottom: "4px", fontWeight: "200" }}>
      <strong>O:</strong> {open} <strong>H:</strong> {high} <strong>L:</strong> {low} <strong>C:</strong> {currentPrice}
    </div>
    <div style={{ marginBottom: "4px", fontWeight: "200" }}>
      <strong>Vol:</strong> {volume}
    </div>
    <div style={{
      color: priceChange >= 0 ? "#00ff88" : "#ff4444",
      fontWeight: "200"
    }}>
      {priceChange >= 0 ? "+" : ""}{priceChange} ({priceChangePercent >= 0 ? "+" : ""}{priceChangePercent}%)
    </div>
  </div>
);
