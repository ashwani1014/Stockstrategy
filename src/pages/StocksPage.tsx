import { useMemo, useState } from 'react';
import { MarketCapFilter, StockItem } from '../types';

interface StocksPageProps {
  stocks: StockItem[];
  onOpenStock: (symbol: string) => void;
  onScanCategory: (capFilter: MarketCapFilter) => void;
}

const PAGE_SIZE = 25;

export const MARKET_CAP_OPTIONS: { value: MarketCapFilter; label: string }[] = [
  { value: 'ALL', label: 'Any' },
  { value: 'EXCL_NANO', label: 'Any excl. Nano Cap (>₹1.28B)' },
  { value: 'Nano Cap', label: 'Nano Cap (<₹1.28B)' },
  { value: 'Micro Cap', label: 'Micro Cap (₹1.28B to ₹4B)' },
  { value: 'Small Cap', label: 'Small Cap (₹4B to ₹50B)' },
  { value: 'Mid Cap', label: 'Mid Cap (₹50B to ₹200B)' },
  { value: 'Large Cap', label: 'Large Cap (₹200B to ₹4T)' },
  { value: 'Mega Cap', label: 'Mega Cap (>₹4T)' },
];

export default function StocksPage({ stocks, onOpenStock, onScanCategory }: StocksPageProps) {
  const [search, setSearch] = useState('');
  const [exchange, setExchange] = useState('ALL');
  const [sector, setSector] = useState('ALL');
  const [capFilter, setCapFilter] = useState<MarketCapFilter>('ALL');
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const map: Record<MarketCapFilter, number> = {
      ALL: stocks.length,
      EXCL_NANO: 0,
      'Nano Cap': 0,
      'Micro Cap': 0,
      'Small Cap': 0,
      'Mid Cap': 0,
      'Large Cap': 0,
      'Mega Cap': 0,
    };
    for (const s of stocks) {
      map[s.marketCapCategory] += 1;
      if (s.marketCapCategory !== 'Nano Cap') map.EXCL_NANO += 1;
    }
    return map;
  }, [stocks]);

  const filtered = useMemo(() => {
    const q = search.trim().toUpperCase();
    return stocks.filter((s) => {
      if (exchange !== 'ALL' && s.exchange !== exchange) return false;
      if (sector !== 'ALL' && s.sector !== sector) return false;
      if (capFilter === 'EXCL_NANO' && s.marketCapCategory === 'Nano Cap') return false;
      if (capFilter !== 'ALL' && capFilter !== 'EXCL_NANO' && s.marketCapCategory !== capFilter) {
        return false;
      }
      if (q && !s.symbol.includes(q) && !s.company.toUpperCase().includes(q)) return false;
      return true;
    });
  }, [stocks, search, exchange, sector, capFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <main className="p-6 flex flex-col gap-4">
      {/* Market Cap Division Panel */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md">Divide Stocks by Market Cap</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select a market cap segment to filter the universe or run the scanner directly on that segment.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onScanCategory(capFilter)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">filter_alt</span>
            <span>Scan This Category</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {MARKET_CAP_OPTIONS.map((opt) => {
            const active = capFilter === opt.value;
            return (
              <label
                key={opt.value}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded border text-body-sm cursor-pointer transition-colors ${
                  active
                    ? 'border-primary bg-light-primary-container/30 dark:bg-dark-primary-container/30 font-medium'
                    : 'border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="radio"
                    name="marketCapDivision"
                    checked={active}
                    onChange={() => {
                      setCapFilter(opt.value);
                      setPage(1);
                    }}
                    className="text-primary focus:ring-primary"
                  />
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="text-label-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                  {counts[opt.value].toLocaleString('en-IN')}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search symbol or company..."
            aria-label="Search symbol or company"
            className="w-64 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-3 py-1.5"
          />
          <select
            value={exchange}
            onChange={(e) => {
              setExchange(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by exchange"
            className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
          >
            <option value="ALL">All Exchanges</option>
            <option value="NSE">NSE</option>
            <option value="BSE">BSE</option>
          </select>
          <select
            value={sector}
            onChange={(e) => {
              setSector(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by sector"
            className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
          >
            <option value="ALL">All Sectors</option>
            <option value="Energy">Energy</option>
            <option value="IT">IT</option>
            <option value="Banking">Banking</option>
            <option value="Auto">Auto</option>
            <option value="Pharma">Pharma</option>
            <option value="FMCG">FMCG</option>
          </select>
        </div>
        <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          Showing {pageItems.length} of {filtered.length.toLocaleString('en-IN')} stocks (Simulated)
        </span>
      </section>

      {/* Compact Table */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
              <tr>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Symbol</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Company</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Cap</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Price</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Change</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Volume</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Market Cap</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {pageItems.map((stock) => {
                const positive = stock.changePct >= 0;
                return (
                  <tr key={stock.symbol} className="hover:bg-light-surface-container-high/50 dark:hover:bg-dark-surface-container-high/50">
                    <td className="px-4 py-2.5 font-medium">{stock.symbol}</td>
                    <td className="px-4 py-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {stock.company}
                    </td>
                    <td className="px-4 py-2.5 text-label-sm">
                      <span className="px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline">
                        {stock.marketCapCategory}
                      </span>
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
                    <td className="px-4 py-2.5 text-right text-body-sm tabular-nums">{stock.volume}</td>
                    <td className="px-4 py-2.5 text-right text-body-sm tabular-nums">{stock.marketCap}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenStock(stock.symbol)}
                        className="text-label-sm font-medium text-primary hover:underline cursor-pointer"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-light-outline dark:border-dark-outline flex items-center justify-between text-label-sm">
          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded border border-light-outline dark:border-dark-outline disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded border border-light-outline dark:border-dark-outline disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
