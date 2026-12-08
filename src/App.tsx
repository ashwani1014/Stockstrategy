import { useCallback, useEffect, useMemo, useState } from 'react';
import Toast from './components/Toast';
import { getStockUniverse } from './data/stockUniverse';
import OverviewPage from './pages/OverviewPage';
import PublishedStrategiesPage from './pages/PublishedStrategiesPage';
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
  { id: 'stocks', label: 'Stock Universe', icon: 'candlestick_chart' },
  { id: 'scanner', label: 'Stock Scanner', icon: 'filter_alt' },
  { id: 'indicators', label: 'Indicators', icon: 'ssid_chart' },
  { id: 'strategies', label: 'Strategy Builder', icon: 'tune' },
  { id: 'watchlists', label: 'Watchlists', icon: 'bookmark' },
  { id: 'published-strategies', label: 'Published Strategies', icon: 'verified' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const USER_NAV: { id: PageId; label: string; icon: string }[] = [
  { id: 'user-watchlists', label: 'Overview', icon: 'grid_view' },
  { id: 'user-stock-detail', label: 'Stocks', icon: 'candlestick_chart' },
  { id: 'user-watchlists', label: 'Watchlists', icon: 'bookmark' },
];

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE');
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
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

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toUpperCase();
    if (!q) return [];
    return stocks
      .filter((s) => s.symbol.includes(q) || s.company.toUpperCase().includes(q))
      .slice(0, 6);
  }, [globalSearch, stocks]);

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
        return { title: 'Stock Universe', subtitle: '5,000 Simulated Equities', docTitle: 'Stock Universe — StockStrategy' };
      case 'scanner':
        return { title: 'Stock Scanner', subtitle: 'Simulated Market Scan', docTitle: 'Stock Scanner — StockStrategy' };
      case 'indicators':
      case 'settings':
        return { title: 'Indicators & Settings', subtitle: 'EMA & Supertrend', docTitle: 'Indicators — StockStrategy' };
      case 'strategies':
        return { title: 'Strategy Builder', subtitle: 'LocalStorage Persisted', docTitle: 'Strategy Builder — StockStrategy' };
      case 'watchlists':
        return { title: 'Watchlists', subtitle: 'Publish to User View', docTitle: 'Watchlists — StockStrategy' };
      case 'published-strategies':
        return { title: 'Published Strategies', subtitle: 'Active Rulesets', docTitle: 'Published Strategies — StockStrategy' };
      case 'user-watchlists':
        return { title: 'User Dashboard', subtitle: 'Read-Only', isPill: true, docTitle: 'User Dashboard — StockStrategy' };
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
    setGlobalSearch('');
    setMobileMenuOpen(false);
    setActivePage('user-stock-detail');
  }

  function handleSelectPage(page: PageId) {
    setActivePage(page);
    setMobileMenuOpen(false);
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
      strategyName: strategies[0]?.name ?? 'EMA + Supertrend Bullish Strategy',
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
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Responsive Left Sidebar (Drawer on mobile, fixed on lg+) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 lg:static lg:w-60 shrink-0 bg-light-surface-container dark:bg-dark-surface-container border-r border-light-outline dark:border-dark-outline min-h-screen flex flex-col justify-between transition-transform duration-200 ease-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex flex-col gap-6">
          <div className="flex flex-col gap-1 px-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-primary flex items-center justify-center text-on-primary">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">show_chart</span>
                </div>
                <span className="font-title text-title-md">StockStrategy</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={
                    isUserView
                      ? 'font-label text-label-sm px-1.5 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      : 'font-label text-label-sm px-1.5 py-0.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  }
                >
                  {isUserView ? 'User' : 'Admin'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="lg:hidden p-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
                </button>
              </div>
            </div>
            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
              Smarter Market Analysis. Structured Trading Strategies.
            </p>
          </div>

          <nav aria-label={isUserView ? 'User navigation' : 'Admin navigation'} className="flex flex-col gap-1">
            {(isUserView ? USER_NAV : ADMIN_NAV).map((item, idx) => {
              const isActive =
                item.id === activePage && !(isUserView && idx === 2 && activePage === 'user-watchlists');
              return (
                <button
                  key={`${item.id}-${item.label}`}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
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

        {/* Demo Role Switcher */}
        <div className="p-4 border-t border-light-outline dark:border-dark-outline flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant font-semibold">
            Demo Role Switcher
          </span>
          <button
            type="button"
            onClick={() => handleSelectPage(isUserView ? 'overview' : 'user-watchlists')}
            className="flex items-center justify-between px-3 py-2 rounded border border-light-outline dark:border-dark-outline text-label-sm font-label hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
          >
            <span>Switch to {isUserView ? 'Admin View' : 'User View'}</span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">swap_horiz</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation */}
        <header className="h-14 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline dark:border-dark-outline px-4 sm:px-6 flex items-center justify-between gap-3 relative">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">menu</span>
            </button>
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
                <span className="hidden md:inline font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  {pageMeta.subtitle}
                </span>
              ))}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Global Search */}
            <div className="relative hidden sm:block">
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search NSE/BSE stock..."
                aria-label="Global stock search"
                className="w-48 lg:w-56 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
              />
              {searchResults.length > 0 && (
                <div className="absolute right-0 mt-1 w-64 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container shadow-md z-40 divide-y divide-light-outline dark:divide-dark-outline">
                  {searchResults.map((s) => (
                    <button
                      key={s.symbol}
                      type="button"
                      onClick={() => handleOpenStock(s.symbol)}
                      className="w-full px-3 py-2 text-left flex items-center justify-between hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
                    >
                      <span className="font-medium text-body-sm">{s.symbol}</span>
                      <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {s.exchange}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Market Status */}
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-bullish-container/60 dark:bg-dark-bullish-container/60 text-light-on-bullish-container dark:text-dark-on-bullish-container text-label-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-light-bullish dark:bg-dark-bullish" />
              Simulated EOD
            </span>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((p) => !p)}
                aria-label="Notifications"
                className="p-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">notifications</span>
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container shadow-md p-3 z-40 flex flex-col gap-2 text-body-sm">
                  <div className="flex items-center justify-between font-semibold">
                    <span>Notifications</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-label-sm text-primary cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Simulated EOD scan completed: {matchingCount} stocks matched EMA + Supertrend.
                  </p>
                </div>
              )}
            </div>

            {/* Theme Switcher */}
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

            {activePage === 'watchlists' && (
              <button
                type="button"
                onClick={handleCreateWatchlist}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
              >
                + Create Watchlist
              </button>
            )}

            {(activePage === 'settings' || activePage === 'indicators') && (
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
            stocks={stocks}
            strategies={strategies}
            watchlists={watchlists}
            matchingCount={matchingCount}
            onNavigate={setActivePage}
            onOpenStock={handleOpenStock}
          />
        )}
        {activePage === 'stocks' && <StocksPage stocks={stocks} onOpenStock={handleOpenStock} />}
        {activePage === 'scanner' && (
          <ScannerPage
            stocks={stocks}
            strategies={strategies}
            onOpenStock={handleOpenStock}
            onNavigate={setActivePage}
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
        {activePage === 'published-strategies' && (
          <PublishedStrategiesPage
            strategies={strategies}
            onRunInScanner={() => setActivePage('scanner')}
          />
        )}
        {(activePage === 'settings' || activePage === 'indicators') && (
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
