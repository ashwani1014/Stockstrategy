import { useMemo, useState } from 'react';
import { StockItem, Watchlist } from '../types';

interface UserWatchlistsPageProps {
  watchlists: Watchlist[];
  stocks: StockItem[];
  onOpenStock: (symbol: string) => void;
}

export default function UserWatchlistsPage({ watchlists, stocks, onOpenStock }: UserWatchlistsPageProps) {
  const publishedWatchlists = useMemo(() => watchlists.filter((w) => w.published), [watchlists]);
  const [selectedWlId, setSelectedWlId] = useState<string>(publishedWatchlists[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<'default' | 'change' | 'price'>('default');

  const activeWatchlist =
    publishedWatchlists.find((w) => w.id === selectedWlId) ?? publishedWatchlists[0] ?? null;

  const stockMap = useMemo(() => new Map(stocks.map((s) => [s.symbol, s])), [stocks]);

  const filteredStocks = useMemo(() => {
    if (!activeWatchlist) return [];
    const base = activeWatchlist.symbols
      .map((sym) => stockMap.get(sym))
      .filter((s): s is StockItem => Boolean(s));

    const q = search.trim().toUpperCase();
    const list = q ? base.filter((s) => s.symbol.includes(q)) : [...base];

    if (sortMode === 'change') {
      list.sort((a, b) => b.changePct - a.changePct);
    } else if (sortMode === 'price') {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeWatchlist, stockMap, search, sortMode]);

  return (
    <main className="p-6 flex flex-col gap-6">
      {/* Compact Market Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex items-center justify-between">
          <div>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">NIFTY 50 (Simulated)</span>
            <p className="font-mono text-mono-lg tabular-nums">24,618.45</p>
          </div>
          <span className="text-body-sm font-medium text-light-bullish dark:text-dark-bullish tabular-nums">+0.84%</span>
        </article>
        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex items-center justify-between">
          <div>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">BANK NIFTY (Simulated)</span>
            <p className="font-mono text-mono-lg tabular-nums">52,840.20</p>
          </div>
          <span className="text-body-sm font-medium text-light-bullish dark:text-dark-bullish tabular-nums">+1.12%</span>
        </article>
        <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex items-center justify-between">
          <div>
            <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Top Mover (Simulated)</span>
            <p className="font-title text-title-md">INFY · ₹1,620.00</p>
          </div>
          <span className="text-body-sm font-medium text-light-bullish dark:text-dark-bullish tabular-nums">+2.10%</span>
        </article>
      </section>

      {/* Published Watchlists Table */}
      <section
        id="published-watchlists"
        className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between">
          <h2 className="font-headline text-headline-md">Active Strategy Watchlists</h2>
          <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Select a watchlist to view stocks
          </span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
            <tr>
              <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Watchlist</th>
              <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Timeframe</th>
              <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Matching Stocks</th>
              <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
            {publishedWatchlists.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No published watchlists yet. Publish a watchlist from Admin View to display it here.
                </td>
              </tr>
            ) : (
              publishedWatchlists.map((wl) => {
                const active = wl.id === activeWatchlist?.id;
                return (
                  <tr
                    key={wl.id}
                    onClick={() => setSelectedWlId(wl.id)}
                    className={
                      active
                        ? 'bg-light-primary-container/30 dark:bg-dark-primary-container/30 cursor-pointer'
                        : 'hover:bg-light-surface-container-high/50 dark:hover:bg-dark-surface-container-high/50 cursor-pointer'
                    }
                  >
                    <td className="px-4 py-2.5 font-medium text-body-md">{wl.name}</td>
                    <td className="px-4 py-2.5 text-body-sm">{wl.timeframe}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-mono-sm tabular-nums">{wl.symbols.length}</td>
                    <td className="px-4 py-2.5 text-right text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {wl.updatedAt}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>

      {/* Watchlist Constituent Stocks (Read-Only) */}
      {activeWatchlist && (
        <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md">{activeWatchlist.name} — Stocks</h2>
            <div className="flex items-center gap-2">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stocks..."
                aria-label="Search stocks"
                className="w-48 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1"
              />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as 'default' | 'change' | 'price')}
                aria-label="Sort stocks"
                className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1"
              >
                <option value="default">Sort: Default</option>
                <option value="change">Sort: Top Gainers</option>
                <option value="price">Sort: Price</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
                <tr>
                  <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Symbol</th>
                  <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Price</th>
                  <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Change</th>
                  <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Supertrend</th>
                  <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Chart</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
                {filteredStocks.map((stock) => {
                  const positive = stock.changePct >= 0;
                  return (
                    <tr key={stock.symbol}>
                      <td className="px-4 py-2.5 font-medium">
                        <button
                          type="button"
                          onClick={() => onOpenStock(stock.symbol)}
                          className="hover:text-primary cursor-pointer"
                        >
                          {stock.symbol}
                        </button>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-mono-md tabular-nums">
                        ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-mono text-mono-md tabular-nums ${
                          positive ? 'text-light-bullish dark:text-dark-bullish' : 'text-light-bearish dark:text-dark-bearish'
                        }`}
                      >
                        {positive ? '+' : ''}
                        {stock.changePct.toFixed(2)}%
                      </td>
                      <td
                        className={`px-4 py-2.5 text-body-sm ${
                          stock.supertrend === 'BUY'
                            ? 'text-light-bullish dark:text-dark-bullish'
                            : 'text-light-bearish dark:text-dark-bearish'
                        }`}
                      >
                        {stock.supertrend === 'BUY' ? 'Buy' : 'Sell'}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenStock(stock.symbol)}
                          className="text-label-sm font-medium text-primary hover:underline cursor-pointer"
                        >
                          Open Chart
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
