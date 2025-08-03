// Component Performance Optimizer for WitnessOS
// React component memoization and rendering optimization

import React, { useMemo, useCallback, useRef, useEffect, useState, createContext, useContext } from "react";

// Simple debounce implementation
function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// Simple throttle implementation
function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
}

export interface ComponentMetrics {
  renderCount: number;
  lastRenderTime: number;
  averageRenderTime: number;
  propsChanges: number;
  memoryUsage: number;
}

export interface OptimizationConfig {
  enableMemoization: boolean;
  enableDebouncing: boolean;
  enableThrottling: boolean;
  debounceDelay: number;
  throttleDelay: number;
  maxRenderCount: number;
}

/**
 * Component performance monitoring hook
 */
export function useComponentMetrics(componentName: string): ComponentMetrics {
  const metricsRef = useRef<ComponentMetrics>({
    renderCount: 0,
    lastRenderTime: 0,
    averageRenderTime: 0,
    propsChanges: 0,
    memoryUsage: 0
  });

  const startTime = useRef<number>(0);

  useEffect(() => {
    startTime.current = performance.now();
    metricsRef.current.renderCount++;

    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime.current;
      
      metricsRef.current.lastRenderTime = renderTime;
      metricsRef.current.averageRenderTime = 
        (metricsRef.current.averageRenderTime + renderTime) / 2;

      // Log performance warnings
      if (renderTime > 16) { // 60fps threshold
        console.warn(`Slow render detected in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }

      if (metricsRef.current.renderCount > 100) {
        console.warn(`High render count in ${componentName}: ${metricsRef.current.renderCount}`);
      }
    };
  });

  return metricsRef.current;
}

/**
 * Optimized state hook with debouncing
 */
export function useOptimizedState<T>(
  initialValue: T,
  config: Partial<OptimizationConfig> = {}
): [T, (value: T) => void, T] {
  const [state, setState] = useState<T>(initialValue);
  const [debouncedState, setDebouncedState] = useState<T>(initialValue);
  
  const defaultConfig: OptimizationConfig = {
    enableMemoization: true,
    enableDebouncing: true,
    enableThrottling: false,
    debounceDelay: 300,
    throttleDelay: 100,
    maxRenderCount: 50
  };

  const finalConfig = { ...defaultConfig, ...config };

  const debouncedSetState = useCallback(
    debounce((value: T) => {
      setDebouncedState(value);
    }, finalConfig.debounceDelay),
    [finalConfig.debounceDelay]
  );

  const optimizedSetState = useCallback((value: T) => {
    setState(value);
    if (finalConfig.enableDebouncing) {
      debouncedSetState(value);
    } else {
      setDebouncedState(value);
    }
  }, [finalConfig.enableDebouncing, debouncedSetState]);

  return [state, optimizedSetState, debouncedState];
}

/**
 * Memoized component wrapper
 */
export function withMemoization<P extends object>(
  Component: React.ComponentType<P>,
  propsAreEqual?: (prevProps: P, nextProps: P) => boolean
): React.ComponentType<P> {
  return React.memo(Component, propsAreEqual);
}

/**
 * Custom props comparison for complex objects
 */
export function createPropsComparator<P extends object>(
  keys: (keyof P)[]
): (prevProps: P, nextProps: P) => boolean {
  return (prevProps: P, nextProps: P): boolean => {
    for (const key of keys) {
      if (prevProps[key] !== nextProps[key]) {
        return false;
      }
    }
    return true;
  };
}

/**
 * Optimized list rendering hook
 */
export function useVirtualizedList<T>(
  items: T[],
  itemHeight: number,
  containerHeight: number,
  overscan: number = 5
): {
  visibleItems: T[];
  startIndex: number;
  endIndex: number;
  totalHeight: number;
  offsetY: number;
} {
  const [scrollTop, setScrollTop] = useState(0);

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length - 1,
    Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
  );

  const visibleItems = useMemo(() => {
    return items.slice(startIndex, endIndex + 1);
  }, [items, startIndex, endIndex]);

  const totalHeight = items.length * itemHeight;
  const offsetY = startIndex * itemHeight;

  return {
    visibleItems,
    startIndex,
    endIndex,
    totalHeight,
    offsetY
  };
}

/**
 * Throttled scroll handler
 */
export function useThrottledScroll(
  callback: (scrollTop: number) => void,
  delay: number = 16
): (event: React.UIEvent) => void {
  const throttledCallback = useCallback(
    throttle((scrollTop: number) => {
      callback(scrollTop);
    }, delay),
    [callback, delay]
  );

  return useCallback((event: React.UIEvent) => {
    const target = event.target as HTMLElement;
    throttledCallback(target.scrollTop);
  }, [throttledCallback]);
}

/**
 * Optimized search hook with debouncing
 */
export function useOptimizedSearch<T>(
  items: T[],
  searchFn: (item: T, query: string) => boolean,
  debounceDelay: number = 300
): {
  query: string;
  setQuery: (query: string) => void;
  filteredItems: T[];
  isSearching: boolean;
} {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const debouncedSetQuery = useCallback(
    debounce((q: string) => {
      setDebouncedQuery(q);
      setIsSearching(false);
    }, debounceDelay),
    [debounceDelay]
  );

  const handleSetQuery = useCallback((q: string) => {
    setQuery(q);
    setIsSearching(true);
    debouncedSetQuery(q);
  }, [debouncedSetQuery]);

  const filteredItems = useMemo(() => {
    if (!debouncedQuery.trim()) {
      return items;
    }
    return items.filter(item => searchFn(item, debouncedQuery));
  }, [items, debouncedQuery, searchFn]);

  return {
    query,
    setQuery: handleSetQuery,
    filteredItems,
    isSearching
  };
}

/**
 * Intersection observer hook for lazy loading
 */
export function useIntersectionObserver(
  callback: (isIntersecting: boolean) => void,
  options: IntersectionObserverInit = {}
): React.RefObject<HTMLElement | null> {
  const targetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        callback(entry.isIntersecting);
      },
      {
        threshold: 0.1,
        ...options
      }
    );

    observer.observe(target);

    return () => {
      observer.unobserve(target);
    };
  }, [callback, options]);

  return targetRef;
}

/**
 * Optimized image loading hook
 */
export function useOptimizedImage(
  src: string,
  placeholder?: string
): {
  imageSrc: string;
  isLoading: boolean;
  hasError: boolean;
} {
  const [imageSrc, setImageSrc] = useState(placeholder || "");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!src) return;

    setIsLoading(true);
    setHasError(false);

    const img = new Image();
    
    img.onload = () => {
      setImageSrc(src);
      setIsLoading(false);
    };

    img.onerror = () => {
      setHasError(true);
      setIsLoading(false);
      if (placeholder) {
        setImageSrc(placeholder);
      }
    };

    img.src = src;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src, placeholder]);

  return { imageSrc, isLoading, hasError };
}

/**
 * Performance monitoring context
 */
interface PerformanceContextType {
  metrics: Map<string, ComponentMetrics>;
  config: OptimizationConfig;
  updateConfig: (config: Partial<OptimizationConfig>) => void;
}

const PerformanceContext = createContext<PerformanceContextType | null>(null);

export function PerformanceProvider({ 
  children, 
  initialConfig 
}: { 
  children: React.ReactNode;
  initialConfig?: Partial<OptimizationConfig>;
}) {
  const [config, setConfig] = useState<OptimizationConfig>({
    enableMemoization: true,
    enableDebouncing: true,
    enableThrottling: false,
    debounceDelay: 300,
    throttleDelay: 100,
    maxRenderCount: 50,
    ...initialConfig
  });

  const metricsRef = useRef(new Map<string, ComponentMetrics>());

  const updateConfig = useCallback((newConfig: Partial<OptimizationConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  const value = useMemo(() => ({
    metrics: metricsRef.current,
    config,
    updateConfig
  }), [config, updateConfig]);

  return (
    <PerformanceContext.Provider value={value}>
      {children}
    </PerformanceContext.Provider>
  );
}

export function usePerformanceContext(): PerformanceContextType {
  const context = useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformanceContext must be used within a PerformanceProvider');
  }
  return context;
}

/**
 * Bundle size analyzer (development only)
 */
export function analyzeBundleSize(): {
  totalSize: number;
  componentSizes: Map<string, number>;
  recommendations: string[];
} {
  if (process.env.NODE_ENV !== 'development') {
    return {
      totalSize: 0,
      componentSizes: new Map(),
      recommendations: []
    };
  }

  // This would integrate with webpack-bundle-analyzer in a real implementation
  const recommendations = [
    "Consider code splitting for large components",
    "Use dynamic imports for rarely used features",
    "Optimize image assets and use WebP format",
    "Remove unused dependencies"
  ];

  return {
    totalSize: 0, // Would be calculated from actual bundle
    componentSizes: new Map(),
    recommendations
  };
}

/**
 * Global performance optimizer
 */
export class ComponentPerformanceOptimizer {
  private static instance: ComponentPerformanceOptimizer;
  private metrics = new Map<string, ComponentMetrics>();
  private config: OptimizationConfig;

  private constructor() {
    this.config = {
      enableMemoization: true,
      enableDebouncing: true,
      enableThrottling: false,
      debounceDelay: 300,
      throttleDelay: 100,
      maxRenderCount: 50
    };
  }

  static getInstance(): ComponentPerformanceOptimizer {
    if (!ComponentPerformanceOptimizer.instance) {
      ComponentPerformanceOptimizer.instance = new ComponentPerformanceOptimizer();
    }
    return ComponentPerformanceOptimizer.instance;
  }

  updateMetrics(componentName: string, metrics: ComponentMetrics): void {
    this.metrics.set(componentName, metrics);
  }

  getMetrics(componentName?: string): ComponentMetrics | Map<string, ComponentMetrics> {
    if (componentName) {
      return this.metrics.get(componentName) || {
        renderCount: 0,
        lastRenderTime: 0,
        averageRenderTime: 0,
        propsChanges: 0,
        memoryUsage: 0
      };
    }
    return new Map(this.metrics);
  }

  getPerformanceReport(): {
    totalComponents: number;
    slowComponents: string[];
    highRenderCountComponents: string[];
    recommendations: string[];
  } {
    const slowComponents: string[] = [];
    const highRenderCountComponents: string[] = [];
    const recommendations: string[] = [];

    for (const [name, metrics] of this.metrics) {
      if (metrics.averageRenderTime > 16) {
        slowComponents.push(name);
      }
      if (metrics.renderCount > this.config.maxRenderCount) {
        highRenderCountComponents.push(name);
      }
    }

    if (slowComponents.length > 0) {
      recommendations.push("Consider memoizing slow components: " + slowComponents.join(", "));
    }

    if (highRenderCountComponents.length > 0) {
      recommendations.push("Optimize high-render components: " + highRenderCountComponents.join(", "));
    }

    return {
      totalComponents: this.metrics.size,
      slowComponents,
      highRenderCountComponents,
      recommendations
    };
  }

  clearMetrics(): void {
    this.metrics.clear();
  }
}

// Export singleton instance
export const componentOptimizer = ComponentPerformanceOptimizer.getInstance();