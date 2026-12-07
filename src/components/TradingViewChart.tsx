import { useEffect, useRef } from 'react';
import { Exchange } from '../types';

interface TradingViewChartProps {
  symbol: string;
  exchange: Exchange;
  isDark: boolean;
  interval?: string;
  height?: number;
}

export default function TradingViewChart({
  symbol,
  exchange,
  isDark,
  interval = 'D',
  height = 460,
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.height = `${height}px`;
    widgetDiv.style.width = '100%';
    container.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: `${exchange}:${symbol}`,
      interval,
      timezone: 'Asia/Kolkata',
      theme: isDark ? 'dark' : 'light',
      style: '1',
      locale: 'en',
      allow_symbol_change: true,
      calendar: false,
      support_host: 'https://www.tradingview.com',
    });

    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [exchange, symbol, isDark, interval, height]);

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container w-full rounded overflow-hidden border border-light-outline dark:border-dark-outline"
      style={{ height: `${height}px` }}
    />
  );
}
