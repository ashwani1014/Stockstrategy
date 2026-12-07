import { useState } from 'react';
import { PageId, StockItem, Strategy, Watchlist } from '../types';

interface OverviewPageProps {
  stocks: StockItem[];
  strategies: Strategy[];
  watchlists: Watchlist[];
  matchingCount: number;
  onNavigate: (page: PageId) => void;
  onOpenStock: (symbol: string) => void;
}

const MARKET_INDICES = [
  { name: 'NIFTY 50', price: '24,618.45', change: '+205.10 (+0.84%)', positive: true, meta: '1,524 Adv / 716 Dec' },
  { name: 'SENSEX', price: '81,245.80', change: '+642.30 (+0.80%)', positive: true, meta: 'BSE 30 Benchmark' },
  { name: 'BANK NIFTY', price: '52,840.20', change: '+584.50 (+1.12%)', positive: true, meta: '11 Adv / 1 Dec' },
  { name: 'Market Sentiment', price: 'Bullish', change: '68% Breadth', positive: true, meta: 'Simulated EOD Regime' },
];

const SCANNER_ACTIVITY = [
  { strategy: 'EMA + Supertrend Bullish Strategy', scanned: '5,000', matches: 146, status: 'Completed' },
  { strategy: 'Momentum Breakout', scanned: '500', matches: 18, status: 'Completed' },
  { strategy: 'Trend Reversal', scanned: '500', matches: 12, status: 'Completed' },
  { strategy: 'Golden Cross 50/200', scanned: '5,000', matches: 24, status: 'Completed' },
];

export default function OverviewPage({
  stocks,
  strategies,
  watchlists,
  matchingCount,
  onNavigate,
  onOpenStock,
}: OverviewPageProps) {
  const [moverTab, setMoverTab] = useState<'gainers' | 'losers' | 'active'>('gainers');

  const publishedCount = watchlists.filter((w) => w.published).length;
  const activeStrategiesCount = strategies.filter((s) => s.status === 'Active').length;

  const stats = [
    { label: 'Total Stocks', value: stocks.length.toLocaleString('en-IN'), sub: 'NSE & BSE Universe', bullish: false },
    { label: 'Active Strategies', value: String(activeStrategiesCount), sub: 'Technical Rulesets', bullish: false },
    { label: 'Matching Stocks', value: String(matchingCount), sub: 'Simulated EOD Matches', bullish: true },
    { label: 'Published Watchlists', value: String(publishedCount), sub: 'Live in User View', bullish: false },
  ];

  const coreStocks = stocks.slice(0, 12);
  const gainers = [...coreStocks].sort((a, b) => b.changePct - a.changePct).slice(0, 4);
  const losers = [...coreStocks].sort((a, b) => a.changePct - b.changePct).slice(0, 4);
  const mostActive = [...coreStocks].slice(0, 4);
  const moverRows = moverTab === 'gainers' ? gainers : moverTab === 'losers' ? losers : mostActive;

  return (
    <main className="p-6 flex flex-col gap-6">
      {/* 4 Compact KPI Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-1"
          >
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {stat.label}
            </span>
            <p
              className={`font-mono text-mono-lg tabular-nums ${
                stat.bullish ? 'text-light-bullish dark:text-dark-bullish' : ''
              }`}
            >
              {stat.value}
            </p>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {stat.sub}
            </span>
          </article>
        ))}
      </section>

      {/* A. Market Overview */}
      <section aria-label="Market overview" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md">Market Overview</h2>
          <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Simulated EOD Market Data
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MARKET_INDICES.map((index) => (
            <article
              key={index.name}
              className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {index.name}
                </span>
                <span className="font-mono text-mono-sm text-light-bullish dark:text-dark-bullish tabular-nums">
                  {index.change}
                </span>
              </div>
              <p className="font-mono text-mono-lg tabular-nums">{index.price}</p>
              <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {index.meta}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* B. Market Movers & C. Recent Scanner Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Market Movers */}
        <article className="lg:col-span-5 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-md">Market Movers</h2>
            <div className="inline-flex rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-0.5 text-label-sm">
              <button
                type="button"
                onClick={() => setMoverTab('gainers')}
                className={`px-2 py-0.5 rounded-sm cursor-pointer ${
                  moverTab === 'gainers'
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Gainers
              </button>
              <button
                type="button"
                onClick={() => setMoverTab('losers')}
                className={`px-2 py-0.5 rounded-sm cursor-pointer ${
                  moverTab === 'losers'
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Losers
              </button>
              <button
                type="button"
                onClick={() => setMoverTab('active')}
                className={`px-2 py-0.5 rounded-sm cursor-pointer ${
                  moverTab === 'active'
                    ? 'bg-primary text-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Active
              </button>
            </div>
          </div>
          <div className="divide-y divide-light-outline dark:divide-dark-outline">
            {moverRows.map((s) => {
              const pos = s.changePct >= 0;
              return (
                <div
                  key={s.symbol}
                  onClick={() => onOpenStock(s.symbol)}
                  className="px-4 py-2.5 flex items-center justify-between hover:bg-light-surface-container-high/50 dark:hover:bg-dark-surface-container-high/50 cursor-pointer"
                >
                  <div>
                    <p className="font-medium text-body-md">{s.symbol}</p>
                    <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {s.exchange} · Vol {s.volume}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-mono-md tabular-nums">
                      ₹{s.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </p>
                    <p
                      className={`font-mono text-mono-sm tabular-nums ${
                        pos ? 'text-light-bullish dark:text-dark-bullish' : 'text-light-bearish dark:text-dark-bearish'
                      }`}
                    >
                      {pos ? '+' : ''}
                      {s.changePct.toFixed(2)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        {/* Recent Scanner Activity */}
        <article className="lg:col-span-7 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between">
            <h2 className="font-headline text-headline-md">Recent Scanner Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="text-label-sm font-label text-primary hover:underline cursor-pointer"
            >
              Open Scanner →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
                <tr>
                  <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Strategy Name</th>
                  <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Scanned</th>
                  <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Matches</th>
                  <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
                {SCANNER_ACTIVITY.map((row) => (
                  <tr
                    key={row.strategy}
                    className="hover:bg-light-surface-container-high/50 dark:hover:bg-dark-surface-container-high/50"
                  >
                    <td className="px-4 py-2.5 text-body-md font-medium">{row.strategy}</td>
                    <td className="px-4 py-2.5 text-right text-body-sm tabular-nums">{row.scanned}</td>
                    <td className="px-4 py-2.5 text-right text-body-sm text-light-bullish dark:text-dark-bullish font-medium tabular-nums">
                      {row.matches}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <span className="text-label-sm px-2 py-0.5 rounded bg-light-bullish-container dark:bg-dark-bullish-container text-light-on-bullish-container dark:text-dark-on-bullish-container">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      {/* D. Published Watchlists */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between">
          <h2 className="font-headline text-headline-md">Published Watchlists</h2>
          <button
            type="button"
            onClick={() => onNavigate('watchlists')}
            className="text-label-sm font-label text-primary hover:underline cursor-pointer"
          >
            Manage Watchlists →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
              <tr>
                <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Watchlist Name</th>
                <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Associated Strategy</th>
                <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Stocks</th>
                <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {watchlists.map((wl) => (
                <tr key={wl.id}>
                  <td className="px-4 py-2.5 text-body-md font-medium">{wl.name}</td>
                  <td className="px-4 py-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {wl.strategyName}
                  </td>
                  <td className="px-4 py-2.5 text-right text-body-sm font-mono tabular-nums">{wl.symbols.length}</td>
                  <td className="px-4 py-2.5 text-right">
                    <span
                      className={
                        wl.published
                          ? 'text-label-sm px-2 py-0.5 rounded bg-light-bullish-container dark:bg-dark-bullish-container text-light-on-bullish-container dark:text-dark-on-bullish-container'
                          : 'text-label-sm px-2 py-0.5 rounded bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container'
                      }
                    >
                      {wl.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
