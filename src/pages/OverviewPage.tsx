import { PageId, Strategy, Watchlist } from '../types';

interface OverviewPageProps {
  totalStocks: number;
  strategies: Strategy[];
  watchlists: Watchlist[];
  matchingCount: number;
  onNavigate: (page: PageId) => void;
}

const MARKET_INDICES = [
  {
    name: 'NIFTY 50 (Simulated)',
    price: '24,618.45',
    change: '+205.10 (+0.84%)',
    meta: '1,524 Adv / 716 Dec',
  },
  {
    name: 'BANK NIFTY (Simulated)',
    price: '52,840.20',
    change: '+584.50 (+1.12%)',
    meta: 'Last Scan: 15:30 IST',
  },
];

const SCANNER_ACTIVITY = [
  { strategy: 'EMA + Supertrend Buy', timeframe: '1D', matches: 18, time: '15:30 IST' },
  { strategy: 'Breakout Strategy', timeframe: '1H', matches: 12, time: '14:15 IST' },
  { strategy: 'Golden Cross 50/200', timeframe: '1D', matches: 24, time: 'Yesterday' },
];

export default function OverviewPage({
  totalStocks,
  strategies,
  watchlists,
  matchingCount,
  onNavigate,
}: OverviewPageProps) {
  const publishedCount = watchlists.filter((w) => w.published).length;
  const activeStrategiesCount = strategies.filter((s) => s.status === 'Active').length;

  const stats = [
    { label: 'Total Stocks', value: totalStocks.toLocaleString('en-IN'), bullish: false },
    { label: 'Active Strategies', value: String(activeStrategiesCount), bullish: false },
    { label: 'Matching Stocks', value: String(matchingCount), bullish: true },
    { label: 'Published Watchlists', value: String(publishedCount), bullish: false },
  ];

  return (
    <main className="p-6 flex flex-col gap-6">
      {/* 4 Essential Statistics */}
      <section aria-label="Essential statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
          </article>
        ))}
      </section>

      {/* Market Overview */}
      <section aria-label="Market overview" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MARKET_INDICES.map((index) => (
          <article
            key={index.name}
            className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex items-center justify-between"
          >
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {index.name}
              </p>
              <p className="font-mono text-mono-lg tabular-nums">{index.price}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-mono-md text-light-bullish dark:text-dark-bullish tabular-nums">
                {index.change}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {index.meta}
              </p>
            </div>
          </article>
        ))}
      </section>

      {/* Recent Scanner Activity & Strategy Performance */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <article className="lg:col-span-7 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between">
            <h2 className="font-headline text-headline-md">Recent Scanner Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="text-label-sm font-label text-primary hover:underline cursor-pointer"
            >
              Run Scan
            </button>
          </div>
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
              <tr>
                <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Strategy</th>
                <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Timeframe</th>
                <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Matches</th>
                <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {SCANNER_ACTIVITY.map((row) => (
                <tr
                  key={row.strategy}
                  className="hover:bg-light-surface-container-high/50 dark:hover:bg-dark-surface-container-high/50"
                >
                  <td className="px-4 py-2.5 text-body-md font-medium">{row.strategy}</td>
                  <td className="px-4 py-2.5 text-body-sm">{row.timeframe}</td>
                  <td className="px-4 py-2.5 text-right text-body-sm text-light-bullish dark:text-dark-bullish tabular-nums">
                    {row.matches}
                  </td>
                  <td className="px-4 py-2.5 text-right text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {row.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <article className="lg:col-span-5 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-3">
          <h2 className="font-headline text-headline-md">Strategy Performance</h2>
          <div className="flex flex-col gap-3">
            {strategies.slice(0, 3).map((item, idx) => (
              <div key={item.id}>
                <div className="flex justify-between text-body-sm mb-1">
                  <span>{item.name}</span>
                  <span className="text-light-bullish dark:text-dark-bullish tabular-nums">{item.winRate}% Win</span>
                </div>
                <div className="w-full h-2 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full ${idx === 1 ? 'bg-primary' : 'bg-light-bullish dark:bg-dark-bullish'}`}
                    style={{ width: `${Math.min(100, Math.round(item.winRate))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Recently Published Watchlists */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline flex items-center justify-between">
          <h2 className="font-headline text-headline-md">Recently Published Watchlists</h2>
          <button
            type="button"
            onClick={() => onNavigate('watchlists')}
            className="text-label-sm font-label text-primary hover:underline cursor-pointer"
          >
            Manage Watchlists
          </button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
            <tr>
              <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Watchlist</th>
              <th className="px-4 py-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Timeframe</th>
              <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Stocks</th>
              <th className="px-4 py-2 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
            {watchlists.map((wl) => (
              <tr key={wl.id}>
                <td className="px-4 py-2.5 text-body-md font-medium">{wl.name}</td>
                <td className="px-4 py-2.5 text-body-sm">{wl.timeframe}</td>
                <td className="px-4 py-2.5 text-right text-body-sm tabular-nums">{wl.symbols.length}</td>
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
      </section>
    </main>
  );
}
