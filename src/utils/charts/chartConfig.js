// Chart configuration utilities
export const createChartOptions = (containerElement) => ({
  width: containerElement.clientWidth,
  height: containerElement.clientHeight,
  layout: {
    background: { type: 'solid', color: 'rgba(10,10,10,1)' },
    textColor: '#ffffff',
    fontSize: 12,
    fontFamily: "Dex",
  },
  grid: {
    vertLines: { 
      color: 'rgba(255, 255, 255, 0.1)',
      style: 0,
      visible: true,
    },
    horzLines: { 
      color: 'rgba(255, 255, 255, 0.1)',
      style: 0,
      visible: true,
    },
  },
  crosshair: {
    mode: 0,
    vertLine: {
      color: 'rgba(255, 255, 255, 0.6)',
      width: 1,
      style: 2,
      labelBackgroundColor: '#ffffff',
      labelTextColor: '#000000',
      visible: true,
      labelVisible: true,
    },
    horzLine: {
      color: 'rgba(255, 255, 255, 0.6)',
      width: 1,
      style: 2,
      labelBackgroundColor: '#ffffff',
      labelTextColor: '#000000',
      visible: true,
      labelVisible: true,
    },
  },
  rightPriceScale: {
    borderColor: 'transparent',
    textColor: '#ffffff',
    fontSize: 11,
    entireTextOnly: false,
    scaleMargins: {
      top: 0.08,
      bottom: 0.15,
    },
    borderVisible: false,
    autoScale: true,
  },
  timeScale: {
    borderColor: 'transparent',
    textColor: '#ffffff',
    fontSize: 11,
    timeVisible: true,
    secondsVisible: false,
    rightOffset: 12,
    barSpacing: 6,
    fixLeftEdge: false,
    lockVisibleTimeRangeOnResize: true,
    rightBarStaysOnScroll: true,
    borderVisible: false,
    tickMarkFormatter: (time) => {
      const date = new Date(time * 1000);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric'
      });
    },
    minimumHeight: 40,
  },
  watermark: {
    visible: false,
  },
  handleScroll: {
    mouseWheel: true,
    pressedMouseMove: true,
    horzTouchDrag: true,
    vertTouchDrag: true,
  },
  handleScale: {
    axisPressedMouseMove: {
      time: true,
      price: true,
    },
    axisDoubleClickReset: {
      time: true,
      price: true,
    },
    mouseWheel: true,
    pinch: true,
  },
  trackingMode: {
    exitMode: 1,
  },
});

export const createCandlestickSeriesOptions = () => ({
  upColor: '#22c55e',
  downColor: '#ef4444',
  borderDownColor: '#ef4444',
  borderUpColor: '#22c55e',
  wickDownColor: '#ef4444',
  wickUpColor: '#22c55e',
  priceFormat: {
    type: 'price',
    precision: 6,
    minMove: 0.000001,
  },
  priceLineVisible: false,
  lastValueVisible: true,
  crosshairMarkerVisible: true,
  crosshairMarkerRadius: 3,
  crosshairMarkerBorderColor: '#6366f1',
  crosshairMarkerBackgroundColor: '#6366f1',
});

export const createVolumeSeriesOptions = () => ({
  color: 'rgba(34, 197, 94, 0.3)',
  priceFormat: {
    type: 'volume',
  },
  priceScaleId: 'volume',
  scaleMargins: {
    top: 0.8,
    bottom: 0.02,
  },
  lastValueVisible: false,
  priceLineVisible: false,
});

export const createVolumePriceScaleOptions = () => ({
  scaleMargins: {
    top: 0.8,
    bottom: 0.02,
  },
  borderVisible: false,
  entireTextOnly: true,
});
