import { useCallback, useEffect, useMemo, useState } from 'react';
import Toast from './components/Toast';
import { getStockUniverse } from './data/stockUniverse';
import OverviewPage from './pages/OverviewPage';
import ScannerPage from './pages/ScannerPage';
import SettingsPage from './pages/SettingsPage';
import StockDetailPage from './pages/StockDetailPage';
import StocksPage from './pages/StocksPage';
import StrategiesPage from './pages/StrategiesPage';
import UserWatchlistsPage from './pages/UserWatchlistsPage';
import WatchlistsPage from './pages/WatchlistsPage';
import { IndicatorSettings, PageId, Strategy, Watchlist } from './types';
import {
  loadIndicatorSettings,
  loadStrategies,
  loadWatchlists,
  saveIndicatorSettings,
  saveStrategies,
  saveWatchlists,
} from './utils/storage';

const ADMIN_NAV: { id: PageId; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: 'grid_view' },
  { id: 'stocks', label: 'Stocks', icon: 'candlestick_chart' },
  { id: 'scanner', label: 'Scanner', icon: 'filter_alt' },
  { id: 'strategies', label: 'Strategies', icon: 'tune' },
  { id: 'watchlists', label: 'Watchlists', icon: 'bookmark' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const USER_NAV: { id: PageId; label: string; icon: string }[] = [
  { id: 'user-watchlists', label: 'Overview', icon: 'grid_view' },
  { id: 'user-stock-detail', label: 'Stocks', icon: 'candlestick_chart' },
  { id: 'user-watchlists', label: 'Watchlists', icon: 'bookmark' },
];

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const stocks = useMemo(() => getStockUniverse(), []);
  const [strategies, setStrategies] = useState<Strategy[]>(() => loadStrategies());
  const [watchlists, setWatchlists] = useState<Watchlist[]>(() => loadWatchlists());
  const [indicatorSettings, setIndicatorSettings] = useState<IndicatorSettings>(() =>
    loadIndicatorSettings()
  );

  const selectedStock = useMemo(
    () => stocks.find((s) => s.symbol === selectedSymbol) ?? stocks[0],
    [stocks, selectedSymbol]
  );

  const matchingCount = useMemo(
    () => stocks.filter((s) => s.ema9 > s.ema20 && s.ema20 > s.ema50 && s.supertrend === 'BUY').length,
    [stocks]
  );

  const isUserView = activePage.startsWith('user-');

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    saveStrategies(strategies);
  }, [strategies]);

  useEffect(() => {
    saveWatchlists(watchlists);
  }, [watchlists]);

  useEffect(() => {
    saveIndicatorSettings(indicatorSettings);
  }, [indicatorSettings]);

  const pageMeta = useMemo(() => {
    switch (activePage) {
      case 'overview':
        return { title: 'Overview', subtitle: 'Simulated EOD Data · NSE / BSE', docTitle: 'Overview — StockStrategy' };
      case 'stocks':
        return { title: 'Stock Universe', subtitle: '5,000 Simulated Equities', docTitle: 'Stocks — StockStrategy' };
      case 'scanner':
        return { title: 'Stock Scanner', subtitle: 'Simulated Market Scan', docTitle: 'Scanner — StockStrategy' };
      case 'strategies':
        return { title: 'Strategy Builder', subtitle: 'LocalStorage Persisted', docTitle: 'Strategies — StockStrategy' };
      case 'watchlists':
        return { title: 'Watchlists', subtitle: 'Publish to User View', docTitle: 'Watchlists — StockStrategy' };
      case 'settings':
        return { title: 'Indicator Settings', subtitle: 'EMA & Supertrend', docTitle: 'Settings — StockStrategy' };
      case 'user-watchlists':
        return { title: 'Published Watchlists', subtitle: 'Read-Only', isPill: true, docTitle: 'User Watchlists — StockStrategy' };
      case 'user-stock-detail':
        return {
          title: `${selectedStock.symbol} · ${selectedStock.company}`,
          subtitle: null,
          docTitle: `${selectedStock.symbol} — StockStrategy`,
        };
    }
  }, [activePage, selectedStock]);

  useEffect(() => {
    document.title = pageMeta.docTitle;
  }, [pageMeta.docTitle]);

  function handleOpenStock(symbol: string) {
    setSelectedSymbol(symbol);
    setActivePage('user-stock-detail');
  }

  function handleSaveStrategy(strategy: Strategy) {
    setStrategies((prev) => [strategy, ...prev]);
  }

  function handleDeleteStrategy(id: string) {
    setStrategies((prev) => prev.filter((s) => s.id !== id));
  }

  function handleTogglePublish(id: string) {
    setWatchlists((prev) =>
      prev.map((w) => (w.id === id ? { ...w, published: !w.published, updatedAt: 'Just now' } : w))
    );
  }

  function handleAddStockToWatchlist(watchlistId: string, symbol: string) {
    setWatchlists((prev) =>
      prev.map((w) =>
        w.id === watchlistId && !w.symbols.includes(symbol)
          ? { ...w, symbols: [...w.symbols, symbol], updatedAt: 'Just now' }
          : w
      )
    );
  }

  function handleRemoveStockFromWatchlist(watchlistId: string, symbol: string) {
    setWatchlists((prev) =>
      prev.map((w) =>
        w.id === watchlistId
          ? { ...w, symbols: w.symbols.filter((s) => s !== symbol), updatedAt: 'Just now' }
          : w
      )
    );
  }

  function handleCreateWatchlist() {
    const newWl: Watchlist = {
      id: `wl-${Date.now()}`,
      name: `Custom Watchlist ${watchlists.length + 1}`,
      strategyName: strategies[0]?.name ?? 'EMA + Supertrend Buy',
      timeframe: 'Daily',
      published: false,
      updatedAt: 'Just now',
      symbols: ['RELIANCE', 'INFY', 'HDFCBANK'],
    };
    setWatchlists((prev) => [newWl, ...prev]);
    notify(`Created "${newWl.name}" (Draft)`);
  }

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased">
      {/* Clean Left Sidebar */}
      <aside className="w-56 shrink-0 bg-light-surface-container dark:bg-dark-surface-container border-r border-light-outline dark:border-dark-outline min-h-screen flex flex-col justify-between">
        <div className="p-4 flex flex-col gap-6">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-primary flex items-center justify-center text-on-primary">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">show_chart</span>
              </div>
              <span className="font-title text-title-md">StockStrategy</span>
            </div>
            {isUserView ? (
              <span className="font-label text-label-sm px-1.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant">
                User
              </span>
            ) : (
              <span className="font-label text-label-sm px-1.5 py-0.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                Admin
              </span>
            )}
          </div>

          <nav aria-label={isUserView ? 'User navigation' : 'Admin navigation'} className="flex flex-col gap-1">
            {(isUserView ? USER_NAV : ADMIN_NAV).map((item, idx) => {
              const isActive =
                item.id === activePage && !(isUserView && idx === 2 && activePage === 'user-watchlists');
              return (
                <button
                  key={`${item.id}-${item.label}`}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  className={
                    isActive
                      ? 'flex items-center gap-2.5 px-3 py-2 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-left cursor-pointer'
                      : 'flex items-center gap-2.5 px-3 py-2 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-left cursor-pointer'
                  }
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{item.icon}</span>
                  <span className={isActive ? 'font-label text-label-lg' : 'font-body text-body-md'}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-light-outline dark:border-dark-outline flex flex-col gap-2">
          {isUserView && (
            <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Read-only research view.
            </p>
          )}
          <button
            type="button"
            onClick={() => setActivePage(isUserView ? 'overview' : 'user-watchlists')}
            className="flex items-center justify-between px-3 py-2 rounded border border-light-outline dark:border-dark-outline text-label-sm font-label hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <span>{isUserView ? 'Admin View' : 'User View'}</span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">open_in_new</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline dark:border-dark-outline px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {activePage === 'user-stock-detail' && (
              <button
                type="button"
                onClick={() => setActivePage('user-watchlists')}
                className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-primary cursor-pointer shrink-0"
              >
                ← Watchlists
              </button>
            )}
            <h1 className="font-headline text-headline-md truncate">{pageMeta.title}</h1>
            {activePage === 'user-stock-detail' && (
              <>
                <span className="font-mono text-mono-md tabular-nums shrink-0">
                  ₹{selectedStock.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span
                  className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                    selectedStock.changePct >= 0
                      ? 'text-light-bullish dark:text-dark-bullish'
                      : 'text-light-bearish dark:text-dark-bearish'
                  }`}
                >
                  {selectedStock.changePct >= 0 ? '+' : ''}
                  {selectedStock.changePct.toFixed(2)}%
                </span>
              </>
            )}
            {pageMeta.subtitle &&
              (pageMeta.isPill ? (
                <span className="font-label text-label-sm px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  {pageMeta.subtitle}
                </span>
              ) : (
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  {pageMeta.subtitle}
                </span>
              ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label="Toggle light or dark theme"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-label-sm font-label cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>

            {activePage === 'overview' && (
              <button
                type="button"
                onClick={() => setActivePage('scanner')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
              >
                <span>Open Scanner</span>
              </button>
            )}

            {activePage === 'stocks' && (
              <button
                type="button"
                onClick={() => notify('Simulated 5,000-stock NSE/BSE universe loaded.')}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
              >
                Import Stocks
              </button>
            )}

            {activePage === 'watchlists' && (
              <button
                type="button"
                onClick={handleCreateWatchlist}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
              >
                + Create Watchlist
              </button>
            )}

            {activePage === 'settings' && (
              <button
                type="button"
                onClick={() => notify('Indicator settings saved to localStorage.')}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
              >
                Save Settings
              </button>
            )}
          </div>
        </header>

        {activePage === 'overview' && (
          <OverviewPage
            totalStocks={stocks.length}
            strategies={strategies}
            watchlists={watchlists}
            matchingCount={matchingCount}
            onNavigate={setActivePage}
          />
        )}
        {activePage === 'stocks' && <StocksPage stocks={stocks} onOpenStock={handleOpenStock} />}
        {activePage === 'scanner' && (
          <ScannerPage
            stocks={stocks}
            strategies={strategies}
            onOpenStock={handleOpenStock}
            onNotify={notify}
          />
        )}
        {activePage === 'strategies' && (
          <StrategiesPage
            strategies={strategies}
            onSaveStrategy={handleSaveStrategy}
            onDeleteStrategy={handleDeleteStrategy}
            onNotify={notify}
          />
        )}
        {activePage === 'watchlists' && (
          <WatchlistsPage
            watchlists={watchlists}
            stocks={stocks}
            onTogglePublish={handleTogglePublish}
            onAddStockToWatchlist={handleAddStockToWatchlist}
            onRemoveStockFromWatchlist={handleRemoveStockFromWatchlist}
            onOpenStock={handleOpenStock}
            onNotify={notify}
          />
        )}
        {activePage === 'settings' && (
          <SettingsPage settings={indicatorSettings} onChangeSettings={setIndicatorSettings} />
        )}
        {activePage === 'user-watchlists' && (
          <UserWatchlistsPage
            watchlists={watchlists}
            stocks={stocks}
            onOpenStock={handleOpenStock}
          />
        )}
        {activePage === 'user-stock-detail' && (
          <StockDetailPage stock={selectedStock} isDark={isDark} />
        )}
      </div>

      <Toast message={toastMsg} />
    </div>
  );
}
