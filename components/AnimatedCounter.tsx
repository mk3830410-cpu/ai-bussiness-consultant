import React, { useEffect, useRef, useState } from 'react';
import { formatCurrency } from './FinancialCharts';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  formatter?: (value: number) => string;
  className?: string;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smoothly animates a numeric value using requestAnimationFrame when it enters
 * the viewport. Respects prefers-reduced-motion and renders tabular numerals to
 * avoid layout jitter.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 950,
  decimals = 0,
  prefix = '',
  suffix = '',
  formatter,
  className = '',
}) => {
  const safeTarget = Number.isFinite(value) ? value : 0;
  const [displayValue, setDisplayValue] = useState<number>(safeTarget);
  const [hasEntered, setHasEntered] = useState<boolean>(false);
  const ref = useRef<HTMLSpanElement | null>(null);
  const prevTargetRef = useRef<number>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEntered) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || duration <= 0) {
      setDisplayValue(safeTarget);
      prevTargetRef.current = safeTarget;
      return;
    }

    const startValue = prevTargetRef.current;
    if (startValue === safeTarget) {
      setDisplayValue(safeTarget);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeOutCubic(progress);
      const current = startValue + (safeTarget - startValue) * eased;

      if (progress < 1) {
        setDisplayValue(current);
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(safeTarget);
        prevTargetRef.current = safeTarget;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [safeTarget, duration, hasEntered]);

  const formatted = formatter
    ? formatter(displayValue)
    : decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString();

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

interface AnimatedCurrencyCounterProps {
  value: number;
  duration?: number;
  className?: string;
}

export const AnimatedCurrencyCounter: React.FC<AnimatedCurrencyCounterProps> = ({
  value,
  duration = 1000,
  className = '',
}) => {
  return (
    <AnimatedCounter
      value={value}
      duration={duration}
      className={className}
      formatter={(v) => formatCurrency(Math.round(v))}
    />
  );
};

export default AnimatedCounter;
