import { useEffect, useMemo, useState } from 'react';
import { MARKET_CAP_OPTIONS } from './StocksPage';
import { MarketCapFilter, PageId, StockItem, Strategy } from '../types';
import { calculate3MARibbon, calculateEMACross, generateSimulatedOHLC } from '../utils/indicators';

interface ScannerPageProps {
  stocks: StockItem[];
  strategies: Strategy[];
  initialCapFilter?: MarketCapFilter;
  onOpenStock: (symbol: string) => void;
  onNavigate: (page: PageId) => void;
  onNotify: (msg: string) => void;
}

export default function ScannerPage({
  stocks,
  strategies,
  initialCapFilter = 'ALL',
  onOpenStock,
  onNavigate,
  onNotify,
}: ScannerPageProps) {
  const [capFilter, setCapFilter] = useState<MarketCapFilter>(initialCapFilter);
  const [timeframe, setTimeframe] = useState('1D');
  const [indicators, setIndicators] = useState('All 3 (Supertrend + EMA Cross + 3MA Ribbon)');
  const [filterMode, setFilterMode] = useState<'all' | 'matches'>('all');
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);

  const filteredPool = useMemo(() => {
    return stocks.filter((s) => {
      if (capFilter === 'EXCL_NANO' && s.marketCapCategory === 'Nano Cap') return false;
      if (capFilter !== 'ALL' && capFilter !== 'EXCL_NANO' && s.marketCapCategory !== capFilter) {
        return false;
      }
      return true;
    });
  }, [stocks, capFilter]);

  const universeLimit = filteredPool.length;

  const evaluatedRows = useMemo(() => {
    const pool = filteredPool.slice(0, universeLimit).slice(0, 50);
    return pool.map((s, idx) => {
      const bars = generateSimulatedOHLC(s.price, 35, idx + 1);
      const closes = bars.map((b) => b.close);
      const emaCross = calculateEMACross(closes);
      const ribbon = calculate3MARibbon(closes, 50, 100, 200);
      const emaSignal = emaCross.cross01;
      const match =
        indicators === 'Supertrend (10, 3)'
          ? s.supertrend === 'BUY'
          : indicators === 'EMA Cross (7/21/50/200)'
          ? emaCross.cross01 === 'Bullish'
          : indicators === '3MA Alignment Ribbon (50/100/200)'
          ? ribbon === 'Bullish'
          : emaCross.cross01 === 'Bullish' && s.supertrend === 'BUY' && ribbon !== 'Bearish';
      return {
        ...s,
        emaSignal,
        ribbon,
        match,
      };
    });
  }, [filteredPool, universeLimit, indicators]);

  const matchCount = evaluatedRows.filter((r) => r.match).length;
  const visibleRows = filterMode === 'matches' ? evaluatedRows.filter((r) => r.match) : evaluatedRows;

  useEffect(() => {
    if (!isScanning) return;
    setProgress(10);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 18;
      });
    }, 150);

    const timer = setTimeout(() => {
      clearInterval(interval);
      setIsScanning(false);
      setProgress(100);
      onNotify(`Scan complete: ${matchCount} matching stocks found (Simulated).`);
    }, 1050);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [isScanning, matchCount, onNotify]);

  function handleReset() {
    setCapFilter('ALL');
    setTimeframe('1D');
    setIndicators('All 3 (Supertrend + EMA Cross + 3MA Ribbon)');
    setFilterMode('all');
    onNotify('Scanner filters reset to defaults.');
  }

  return (
    <main className="p-6 pb-24 flex flex-col gap-5">
      {/* Hero Header */}
      <section className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-display-md">Discover Market Opportunities</h2>
          <span className="text-label-sm px-2.5 py-1 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Simulated Market Data · Demo Mode
          </span>
        </div>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Scan thousands of stocks using technical indicators and custom strategies.
        </p>
      </section>

      {/* Prominent Scanner Configuration Panel */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="capSel" className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Market Cap Division
            </label>
            <select
              id="capSel"
              value={capFilter}
              onChange={(e) => setCapFilter(e.target.value as MarketCapFilter)}
              className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-2"
            >
              {MARKET_CAP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="tfSel" className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Timeframe
            </label>
            <select
              id="tfSel"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-2"
            >
              <option>5m</option>
              <option>15m</option>
              <option>30m</option>
              <option>1H</option>
              <option>4H</option>
              <option>1D</option>
              <option>1W</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="indSel" className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Indicators
            </label>
            <select
              id="indSel"
              value={indicators}
              onChange={(e) => setIndicators(e.target.value)}
              className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-2"
            >
              <option>All 3 (Supertrend + EMA Cross + 3MA Ribbon)</option>
              <option>Supertrend (10, 3)</option>
              <option>EMA Cross (7/21/50/200)</option>
              <option>3MA Alignment Ribbon (50/100/200)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline dark:border-dark-outline">
          <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Universe: <strong className="text-light-on-surface dark:text-dark-on-surface">{universeLimit.toLocaleString('en-IN')} stocks</strong> · Timeframe: <strong className="text-light-on-surface dark:text-dark-on-surface">{timeframe}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-label-lg font-label hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => onNavigate('strategies')}
              className="px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-label-lg font-label hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              Save Strategy
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => setIsScanning(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">play_arrow</span>
              <span>{isScanning ? 'Scanning...' : 'Start Scan'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Scanning Progress */}
      {isScanning && (
        <div className="bg-light-surface-container dark:bg-dark-surface-container border border-primary rounded-lg px-4 py-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[18px] text-primary animate-spin" aria-hidden="true">
                progress_activity
              </span>
              <span className="text-body-sm font-medium">
                Scanning {capFilter === 'ALL' ? 'All Stocks' : capFilter} ({Math.min(universeLimit, Math.round((progress / 100) * universeLimit)).toLocaleString('en-IN')} / {universeLimit.toLocaleString('en-IN')} stocks) · {matchCount} matches found
              </span>
            </div>
            <span className="text-label-sm font-mono text-primary tabular-nums">
              {Math.min(100, progress)}%
            </span>
          </div>
          <div className="w-full h-1.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
            <div className="h-full bg-primary transition-all duration-150" style={{ width: `${Math.min(100, progress)}%` }} />
          </div>
        </div>
      )}

      {/* Results Table */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-headline text-headline-md">Scan Results (Simulated)</h3>
            <span className="text-label-sm px-2 py-0.5 rounded bg-light-bullish-container dark:bg-dark-bullish-container text-light-on-bullish-container dark:text-dark-on-bullish-container font-medium">
              {matchCount} Matches
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={
                filterMode === 'all'
                  ? 'px-2.5 py-1 rounded text-label-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline cursor-pointer'
                  : 'px-2.5 py-1 rounded text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer'
              }
            >
              All ({evaluatedRows.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('matches')}
              className={
                filterMode === 'matches'
                  ? 'px-2.5 py-1 rounded text-label-sm bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline cursor-pointer'
                  : 'px-2.5 py-1 rounded text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer'
              }
            >
              Matches ({matchCount})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
              <tr>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Stock</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Price</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Change</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">EMA Cross (7/21)</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Supertrend</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">3MA Ribbon</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Strategy Match</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">View Chart</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {visibleRows.map((row) => {
                const positive = row.changePct >= 0;
                return (
                  <tr key={row.symbol} className="hover:bg-light-surface-container-high/50 dark:hover:bg-dark-surface-container-high/50">
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenStock(row.symbol)}
                        className="font-semibold text-body-md hover:text-primary cursor-pointer"
                      >
                        {row.symbol}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-mono-md tabular-nums">
                      ₹{row.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono text-mono-md tabular-nums ${
                        positive ? 'text-light-bullish dark:text-dark-bullish' : 'text-light-bearish dark:text-dark-bearish'
                      }`}
                    >
                      {positive ? '+' : ''}
                      {row.changePct.toFixed(2)}%
                    </td>
                    <td
                      className={`px-4 py-2.5 text-body-sm font-medium ${
                        row.emaSignal === 'Bullish'
                          ? 'text-light-bullish dark:text-dark-bullish'
                          : 'text-light-bearish dark:text-dark-bearish'
                      }`}
                    >
                      Confirm 1
                    </td>
                    <td
                      className={`px-4 py-2.5 text-body-sm font-medium ${
                        row.supertrend === 'BUY'
                          ? 'text-light-bullish dark:text-dark-bullish'
                          : 'text-light-bearish dark:text-dark-bearish'
                      }`}
                    >
                      Confirm 2
                    </td>
                    <td
                      className={`px-4 py-2.5 text-body-sm font-medium ${
                        row.ribbon === 'Bullish'
                          ? 'text-light-bullish dark:text-dark-bullish'
                          : row.ribbon === 'Bearish'
                          ? 'text-light-bearish dark:text-dark-bearish'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {row.ribbon === 'Bullish' ? 'Buy' : row.ribbon === 'Bearish' ? 'Sell' : 'Neutral'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={
                          row.match
                            ? 'text-label-sm px-2 py-0.5 rounded bg-light-bullish-container dark:bg-dark-bullish-container text-light-on-bullish-container dark:text-dark-on-bullish-container font-medium'
                            : 'text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }
                      >
                        {row.match ? 'Match' : 'No Match'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenStock(row.symbol)}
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
    </main>
  );
}
