# DexTracker API Documentation

This directory contains the API documentation for DexTracker, built with [Redoc](https://redocly.com/redoc).

## 📁 Files

- `openapi.yaml` - OpenAPI 3.0 specification defining all API endpoints
- `api-docs.html` - Standalone HTML documentation (can be deployed separately)

## 🚀 Accessing the Documentation

### In Development

Visit: `http://localhost:3000/api-docs`

### Production

The documentation will be available at your production domain:
- Next.js Route: `https://yourdomain.com/api-docs`
- Standalone: `https://yourdomain.com/api-docs.html`

## 📝 API Overview

### Public Endpoints (No Authentication Required)

- `GET /api/pairs` - Get all trading pairs
- `GET /api/price-snapshots` - Get price snapshots
- `GET /api/transaction-snapshots` - Get transaction data
- `GET /api/health` - Health check

### Premium Endpoints (Require API Key)

- `GET /api/pairs/hot` - Get trending/hot pairs
- `GET /api/candles` - Get OHLCV candlestick data

### Authentication

Premium endpoints require an API key in the header:

```bash
curl -H "x-api-key: your_api_key_here" https://api.dextracker.io/v1/pairs/hot
```

## 🔄 Updating the Documentation

1. Edit `public/api/openapi.yaml` to add/modify endpoints
2. The changes will automatically reflect in the documentation
3. No build step required - Redoc reads the YAML file directly

## 🎨 Customization

The Redoc theme can be customized in:
- `src/app/api-docs/page.js` - Next.js integration
- `public/api-docs.html` - Standalone HTML version

## 🛠️ Features

- ✅ Interactive API explorer
- ✅ Code samples in multiple languages
- ✅ Request/response examples
- ✅ Schema documentation
- ✅ Search functionality
- ✅ Mobile responsive
- ✅ Dark/light theme support
- ✅ Export to PDF/OpenAPI spec

## 📚 Resources

- [Redoc Documentation](https://redocly.com/docs/redoc/)
- [OpenAPI Specification](https://swagger.io/specification/)
- [OpenAPI Generator](https://openapi-generator.tech/)

## 🔗 WebSocket Documentation

For real-time data streaming, connect to:

```javascript
const ws = new WebSocket('ws://localhost:4001');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // Handle: price_update, transaction_update, candlestick_update
};
```

WebSocket events:
- `price_update` - Real-time price updates
- `transaction_update` - Transaction snapshots
- `candlestick_update` - OHLCV candle data
