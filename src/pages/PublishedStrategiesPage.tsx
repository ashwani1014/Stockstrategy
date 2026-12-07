import { Strategy } from '../types';

interface PublishedStrategiesPageProps {
  strategies: Strategy[];
  onRunInScanner: () => void;
}

export default function PublishedStrategiesPage({
  strategies,
  onRunInScanner,
}: PublishedStrategiesPageProps) {
  const activeStrategies = strategies.filter((s) => s.status === 'Active');

  return (
    <main className="p-6 flex flex-col gap-5">
      <section className="flex flex-col gap-1">
        <h2 className="font-display text-display-md">Published Strategies</h2>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Active technical strategies available for scanning and watchlist generation.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeStrategies.map((strat) => (
          <article
            key={strat.id}
            className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-5 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-headline text-headline-md">{strat.name}</h3>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {strat.description || strat.indicatorsSummary}
                </p>
              </div>
              <span className="text-label-sm px-2 py-0.5 rounded bg-light-bullish-container dark:bg-dark-bullish-container text-light-on-bullish-container dark:text-dark-on-bullish-container shrink-0">
                Active
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 border-t border-light-outline dark:border-dark-outline">
              <span>Timeframe: <strong className="text-light-on-surface dark:text-dark-on-surface">{strat.timeframe}</strong></span>
              <span>Indicators: <strong className="text-light-on-surface dark:text-dark-on-surface">{strat.indicatorsSummary}</strong></span>
              <span>Simulated Win Rate: <strong className="text-light-bullish dark:text-dark-bullish">{strat.winRate}%</strong></span>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onRunInScanner}
                className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
              >
                Run in Scanner
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
