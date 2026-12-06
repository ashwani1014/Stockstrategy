import { useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import { StockItem, Watchlist } from '../types';

interface WatchlistsPageProps {
  watchlists: Watchlist[];
  stocks: StockItem[];
  onTogglePublish: (id: string) => void;
  onAddStockToWatchlist: (watchlistId: string, symbol: string) => void;
  onRemoveStockFromWatchlist: (watchlistId: string, symbol: string) => void;
  onOpenStock: (symbol: string) => void;
  onNotify: (msg: string) => void;
}

export default function WatchlistsPage({
  watchlists,
  stocks,
  onTogglePublish,
  onAddStockToWatchlist,
  onRemoveStockFromWatchlist,
  onOpenStock,
  onNotify,
}: WatchlistsPageProps) {
  const [selectedWlId, setSelectedWlId] = useState<string>(watchlists[0]?.id ?? '');
  const [selectedAddSymbol, setSelectedAddSymbol] = useState('TATAMOTORS');
  const [pendingPublishToggle, setPendingPublishToggle] = useState<Watchlist | null>(null);

  const activeWatchlist = watchlists.find((w) => w.id === selectedWlId) ?? watchlists[0];
  const stockMap = new Map(stocks.map((s) => [s.symbol, s]));
  const activeStocks = (activeWatchlist?.symbols ?? [])
    .map((sym) => stockMap.get(sym))
    .filter((s): s is StockItem => Boolean(s));

  return (
    <main className="p-6 pb-24 flex flex-col gap-6">
      {/* Watchlists Summary Table */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between">
          <h2 className="font-headline text-headline-md">Admin Watchlists</h2>
          <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Publish to make visible to Users
          </span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
            <tr>
              <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Watchlist Name</th>
              <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Strategy</th>
              <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Stocks</th>
              <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</th>
              <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
            {watchlists.map((wl) => {
              const isSelected = wl.id === activeWatchlist?.id;
              return (
                <tr
                  key={wl.id}
                  onClick={() => setSelectedWlId(wl.id)}
                  className={
                    isSelected
                      ? 'bg-light-surface-container-high/40 dark:bg-dark-surface-container-high/40 cursor-pointer'
                      : 'hover:bg-light-surface-container-high/30 dark:hover:bg-dark-surface-container-high/30 cursor-pointer'
                  }
                >
                  <td className="px-4 py-2.5 font-medium text-body-md">{wl.name}</td>
                  <td className="px-4 py-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {wl.strategyName}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-mono-sm tabular-nums">{wl.symbols.length}</td>
                  <td className="px-4 py-2.5">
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
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingPublishToggle(wl);
                      }}
                      className="text-label-sm font-medium text-primary hover:underline cursor-pointer"
                    >
                      {wl.published ? 'Unpublish' : 'Publish'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Active Watchlist Stocks Table */}
      {activeWatchlist && (
        <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md">{activeWatchlist.name} — Stocks</h2>
            <div className="flex items-center gap-2">
              <select
                aria-label="Select stock to add"
                value={selectedAddSymbol}
                onChange={(e) => setSelectedAddSymbol(e.target.value)}
                className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1"
              >
                {stocks.slice(0, 12).map((s) => (
                  <option key={s.symbol} value={s.symbol}>
                    {s.symbol}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  onAddStockToWatchlist(activeWatchlist.id, selectedAddSymbol);
                  onNotify(`Added ${selectedAddSymbol} to ${activeWatchlist.name}`);
                }}
                className="px-3 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-high dark:bg-dark-surface-container-high text-label-sm font-medium cursor-pointer"
              >
                + Add Stock
              </button>
            </div>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
              <tr>
                <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Symbol</th>
                <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Price</th>
                <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Change</th>
                <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {activeStocks.map((stock) => {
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
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveStockFromWatchlist(activeWatchlist.id, stock.symbol);
                          onNotify(`Removed ${stock.symbol} from ${activeWatchlist.name}`);
                        }}
                        className="text-label-sm text-light-bearish dark:text-dark-bearish hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      <ConfirmModal
        open={Boolean(pendingPublishToggle)}
        title={pendingPublishToggle?.published ? 'Unpublish Watchlist' : 'Publish Watchlist'}
        message={
          pendingPublishToggle?.published
            ? `Unpublishing "${pendingPublishToggle?.name}" will hide it from the User Dashboard.`
            : `Publishing "${pendingPublishToggle?.name}" will make it visible in the User Dashboard.`
        }
        confirmLabel={pendingPublishToggle?.published ? 'Unpublish' : 'Publish'}
        onCancel={() => setPendingPublishToggle(null)}
        onConfirm={() => {
          if (pendingPublishToggle) {
            onTogglePublish(pendingPublishToggle.id);
            onNotify(
              pendingPublishToggle.published
                ? `Unpublished "${pendingPublishToggle.name}"`
                : `Published "${pendingPublishToggle.name}" to User Dashboard`
            );
            setPendingPublishToggle(null);
          }
        }}
      />
    </main>
  );
}
