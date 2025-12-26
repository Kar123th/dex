// Chart resize and lifecycle utilities
export const createResizeHandler = (chart, chartRef, isDisposedRef) => {
  return () => {
    if (isDisposedRef.current || !chart || !chartRef.current || chart._isDisposed) return;
    
    try {
      const rect = chartRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        chart.applyOptions({ 
          width: Math.floor(rect.width),
          height: Math.floor(rect.height)
        });
      }
    } catch (error) {
      console.warn('Window resize error:', error);
    }
  };
};

export const createResizeObserver = (chart, chartRef, isDisposedRef) => {
  if (!window.ResizeObserver) return null;
  
  let timeoutId = null;
  
  const resizeObserver = new ResizeObserver((entries) => {
    if (isDisposedRef.current || !chart || !chartRef.current || chart._isDisposed) return;
    
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      if (isDisposedRef.current || !chart || !chartRef.current || chart._isDisposed) return;
      
      try {
        const entry = entries[0];
        if (entry) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            chart.applyOptions({
              width: Math.floor(width),
              height: Math.floor(height)
            });
          }
        }
      } catch (error) {
        console.warn('Resize error:', error);
      }
    }, 16); // ~60fps debouncing
  });
  
  return resizeObserver;
};

export const createCrosshairHandler = (candleSeries, setCurrentPrice, isDisposedRef) => {
  return (param) => {
    if (isDisposedRef.current) return;
    if (param.time && param.point) {
      const data = param.seriesData.get(candleSeries);
      if (data) {
        setCurrentPrice(data.close);
      }
    }
  };
};

export const cleanupChart = (chart, handleResize, resizeObserver) => {
  return () => {
    // Set disposal flag immediately to prevent any further operations
    if (chart) {
      chart._isDisposed = true;
    }
    
    // Clean up event listeners immediately
    if (handleResize) {
      window.removeEventListener("resize", handleResize);
    }
    
    // Disconnect ResizeObserver immediately
    if (resizeObserver) {
      try {
        resizeObserver.disconnect();
      } catch (e) {
        console.warn('ResizeObserver disconnect failed:', e);
      }
    }
    
    // Remove chart immediately to prevent further rendering
    if (chart) {
      try {
        chart.remove();
      } catch (e) {
        console.warn('Chart cleanup failed:', e);
      }
    }
  };
};
