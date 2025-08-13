export const debounceAdvanced = (func, delay, immediate = false) => {
  let timeoutId;
  let lastCallTime = 0;
  return function executedFunction(...args) {
    const callNow = immediate && !timeoutId;
    const currentTime = Date.now();
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      timeoutId = null;
      if (!immediate) {
        func.apply(this, args);
      }
      lastCallTime = Date.now();
    }, delay);
    if (callNow) {
      func.apply(this, args);
      lastCallTime = currentTime;
    }
  };
};
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};
export const memoize = (func, keyGenerator = (...args) => JSON.stringify(args)) => {
  const cache = new Map();
  return function memoizedFunction(...args) {
    const key = keyGenerator(...args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = func.apply(this, args);
    cache.set(key, result);
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
    return result;
  };
};
export const batch = (func, delay = 16) => {
  let timeoutId;
  let calls = [];
  return function batchedFunction(...args) {
    calls.push(args);
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      const allCalls = [...calls];
      calls = [];
      func(allCalls);
    }, delay);
  };
};
export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.isEnabled = __DEV__;
  }
  startTiming(label) {
    if (!this.isEnabled) return;
    this.metrics.set(label, {
      startTime: Date.now(),
      startMemory: this.getMemoryUsage(),
    });
  }
  endTiming(label) {
    if (!this.isEnabled) return null;
    const metric = this.metrics.get(label);
    if (!metric) return null;
    const endTime = Date.now();
    const endMemory = this.getMemoryUsage();
    const result = {
      label,
      duration: endTime - metric.startTime,
      memoryDelta: endMemory - metric.startMemory,
      timestamp: endTime,
    };
    console.log(`Performance [${label}]:`, result);
    this.metrics.delete(label);
    return result;
  }
  getMemoryUsage() {
    if (typeof performance !== 'undefined' && performance.memory) {
      return performance.memory.usedJSHeapSize / 1024 / 1024;
    }
    return 0;
  }
  logMetrics() {
    if (!this.isEnabled) return;
    console.log('Current Performance Metrics:', Array.from(this.metrics.entries()));
  }
}
export const performanceMonitor = new PerformanceMonitor();
export const withPerformanceMonitoring = (WrappedComponent, componentName) => {
  return React.forwardRef((props, ref) => {
    React.useEffect(() => {
      performanceMonitor.startTiming(`${componentName}_mount`);
      return () => {
        performanceMonitor.endTiming(`${componentName}_mount`);
      };
    }, []);
    return React.createElement(WrappedComponent, { ...props, ref });
  });
};
export const usePerformanceMonitoring = (operationName) => {
  const startTiming = React.useCallback(() => {
    performanceMonitor.startTiming(operationName);
  }, [operationName]);
  const endTiming = React.useCallback(() => {
    return performanceMonitor.endTiming(operationName);
  }, [operationName]);
  return { startTiming, endTiming };
};