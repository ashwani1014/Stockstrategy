import { useState } from 'react';
import TradingViewChart from '../components/TradingViewChart';
import { StockItem } from '../types';

interface StockDetailPageProps {
  stock: StockItem;
  isDark: boolean;
}

const TIMEFRAME_MAP: { label: string; tvInterval: string }[] = [
  { label: '15m', tvInterval: '15' },
  { label: '1H', tvInterval: '60' },
  { label: '1D', tvInterval: 'D' },
  { label: '1W', tvInterval: 'W' },
];

export default function StockDetailPage({ stock, isDark }: StockDetailPageProps) {
  const [interval, setInterval] = useState('D');
  const strategyMatched = stock.ema9 > stock.ema20 && stock.ema20 > stock.ema50 && stock.supertrend === 'BUY';

  return (
    <main className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Spacious TradingView Advanced Chart Area */}
      <article className="lg:col-span-8 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline dark:border-dark-outline">
          <div className="flex items-center gap-2">
            <h2 className="font-headline text-headline-md">
              {stock.exchange}:{stock.symbol}
            </h2>
            <span className="text-label-sm px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant">
              TradingView Chart
            </span>
          </div>

          <div className="flex items-center gap-1">
            {TIMEFRAME_MAP.map((tf) => (
              <button
                key={tf.label}
                type="button"
                onClick={() => setInterval(tf.tvInterval)}
                className={`px-2.5 py-1 rounded text-label-sm cursor-pointer ${
                  interval === tf.tvInterval
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        <TradingViewChart
          symbol={stock.symbol}
          exchange={stock.exchange}
          isDark={isDark}
          interval={interval}
          height={460}
        />

        <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Embedded TradingView Advanced Chart Widget · Technical indicator calculations below use simulated EOD data.
        </p>
      </article>

      {/* Right Research Panel: Overview, Key Statistics & Separate Technical Analysis */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-2">
          <h2 className="font-headline text-headline-md">Stock Overview</h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {stock.company} ({stock.exchange}) · Sector: <strong className="text-light-on-surface dark:text-dark-on-surface">{stock.sector}</strong>
          </p>
          <div className="pt-1 flex items-center justify-between text-body-sm">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Strategy Match</span>
            <span
              className={
                strategyMatched
                  ? 'text-label-sm px-2 py-0.5 rounded bg-light-bullish-container dark:bg-dark-bullish-container text-light-on-bullish-container dark:text-dark-on-bullish-container font-medium'
                  : 'text-label-sm px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }
            >
              {strategyMatched ? 'Matches EMA + Supertrend' : 'Not Matched'}
            </span>
          </div>
        </article>

        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-2">
          <h2 className="font-headline text-headline-md">Key Statistics (Simulated)</h2>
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
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Exchange</span>
              <span className="font-mono">{stock.exchange}</span>
            </div>
          </div>
        </article>

        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-2">
          <h2 className="font-headline text-headline-md">Technical Analysis (Simulated)</h2>
          <div className="divide-y divide-light-outline dark:divide-dark-outline text-body-sm">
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
