// Chart event handlers and interactions
export const createTimeframeHandler = (setActiveTimeframe, setIsLoading) => {
  return (timeframe) => {
    setActiveTimeframe(timeframe);
    setIsLoading(true);
    
    // Simulate data loading - in real implementation, fetch new data here
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };
};

export const createIndicatorToggler = (setIndicators) => {
  return (indicator) => {
    setIndicators(prev => ({
      ...prev,
      [indicator]: !prev[indicator]
    }));
  };
};

export const createDrawingModeHandler = (setDrawingMode) => {
  return (mode) => {
    setDrawingMode(mode);
  };
};

export const createChartClickHandler = (drawingMode, setDrawingTools, isDrawing, setIsDrawing, startPoint, setStartPoint) => {
  return (param) => {
    if (drawingMode === "none" || !param.time || !param.point) return;
    
    if (!isDrawing) {
      // Start drawing
      setIsDrawing(true);
      setStartPoint({
        time: param.time,
        price: param.point.y
      });
    } else {
      // Finish drawing
      const endPoint = {
        time: param.time,
        price: param.point.y
      };
      
      const newTool = {
        id: Date.now(),
        type: drawingMode,
        startPoint,
        endPoint
      };
      
      setDrawingTools(prev => [...prev, newTool]);
      setIsDrawing(false);
      setStartPoint(null);
    }
  };
};

export const createKeyboardHandler = (drawingMode, setDrawingMode) => {
  return (event) => {
    // ESC key cancels drawing mode
    if (event.key === "Escape" && drawingMode !== "none") {
      setDrawingMode("none");
    }
  };
};

export const attachKeyboardListeners = (keyboardHandler) => {
  document.addEventListener("keydown", keyboardHandler);
  return () => document.removeEventListener("keydown", keyboardHandler);
};

export const createVolumeToggler = (setShowVolume) => {
  return () => {
    setShowVolume(prev => !prev);
  };
};

export const createDrawingToolsClearer = (setDrawingTools) => {
  return () => {
    setDrawingTools([]);
  };
};
