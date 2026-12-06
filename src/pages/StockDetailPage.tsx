import { useEffect, useRef } from 'react';
import { StockItem } from '../types';

interface StockDetailPageProps {
  stock: StockItem;
  isDark: boolean;
}

export default function StockDetailPage({ stock, isDark }: StockDetailPageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.height = '420px';
    widgetDiv.style.width = '100%';
    container.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: `${stock.exchange}:${stock.symbol}`,
      interval: 'D',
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
  }, [stock.exchange, stock.symbol, isDark]);

  return (
    <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* TradingView Advanced Chart Widget */}
      <article className="lg:col-span-8 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-light-outline dark:border-dark-outline">
          <h2 className="font-headline text-headline-md">
            {stock.exchange}:{stock.symbol} — TradingView Advanced Chart
          </h2>
          <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Simulated Metrics · Live Widget
          </span>
        </div>

        <div
          ref={containerRef}
          className="tradingview-widget-container w-full rounded overflow-hidden border border-light-outline dark:border-dark-outline"
          style={{ height: '420px' }}
        />
      </article>

      {/* Compact Indicator Summary & Stock Info */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-2">
          <h2 className="font-headline text-headline-md">Key Metrics (Simulated)</h2>
          <div className="divide-y divide-light-outline dark:divide-dark-outline text-body-sm">
            <div className="py-2 flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Volume</span>
              <span className="font-mono tabular-nums">{stock.volume}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Market Cap</span>
              <span className="font-mono tabular-nums">{stock.marketCap}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Supertrend (10,3)</span>
              <span
                className={`font-semibold ${
                  stock.supertrend === 'BUY'
                    ? 'text-light-bullish dark:text-dark-bullish'
                    : 'text-light-bearish dark:text-dark-bearish'
                }`}
              >
                {stock.supertrend}
              </span>
            </div>
          </div>
        </article>

        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-2">
          <h2 className="font-headline text-headline-md">Indicator Summary (Simulated)</h2>
          <div className="divide-y divide-light-outline dark:divide-dark-outline text-body-sm">
            <div className="py-2 flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">EMA 9</span>
              <span className="font-mono text-light-bullish dark:text-dark-bullish tabular-nums">
                ₹{stock.ema9.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">EMA 20</span>
              <span className="font-mono text-light-bullish dark:text-dark-bullish tabular-nums">
                ₹{stock.ema20.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">EMA 50</span>
              <span className="font-mono text-light-bullish dark:text-dark-bullish tabular-nums">
                ₹{stock.ema50.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">EMA 200</span>
              <span className="font-mono text-light-bullish dark:text-dark-bullish tabular-nums">
                ₹{stock.ema200.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
