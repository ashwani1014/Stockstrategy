import { useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import { Strategy } from '../types';

interface StrategiesPageProps {
  strategies: Strategy[];
  onSaveStrategy: (strategy: Strategy) => void;
  onDeleteStrategy: (id: string) => void;
  onNotify: (msg: string) => void;
}

export default function StrategiesPage({
  strategies,
  onSaveStrategy,
  onDeleteStrategy,
  onNotify,
}: StrategiesPageProps) {
  const [stratName, setStratName] = useState('EMA + Supertrend Bullish Strategy');
  const [description, setDescription] = useState(
    'Identifies strong uptrending equities with aligned EMAs and Supertrend BUY confirmation.'
  );
  const [stratTf, setStratTf] = useState('1 Day');
  const [logicOp, setLogicOp] = useState<'AND' | 'OR'>('AND');
  const [showPreview, setShowPreview] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Strategy | null>(null);

  function createStrategyObject(status: 'Active' | 'Draft'): Strategy {
    return {
      id: `strat-${Date.now()}`,
      name: stratName.trim() || 'Untitled Strategy',
      description: description.trim(),
      timeframe: stratTf,
      logic: logicOp,
      indicatorsSummary: 'EMA 9, 20, 50 + Supertrend',
      rules: [
        { left: 'EMA 9', operator: '>', right: 'EMA 20' },
        { left: 'EMA 20', operator: '>', right: 'EMA 50' },
        { left: 'Supertrend (10, 3)', operator: '=', right: 'BUY' },
      ],
      status,
      winRate: 71.4,
      createdAt: 'Just now',
    };
  }

  function handleSave(status: 'Active' | 'Draft') {
    if (!stratName.trim()) return;
    const item = createStrategyObject(status);
    onSaveStrategy(item);
    onNotify(status === 'Draft' ? `Saved draft "${item.name}"` : `Created strategy "${item.name}"`);
  }

  return (
    <main className="p-6 pb-24 flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col gap-1">
        <h2 className="font-display text-display-md">Build Your Trading Strategy</h2>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Combine technical indicators to discover stocks matching your market conditions.
        </p>
      </section>

      {/* Clean Condition Builder */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="stratName" className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Strategy Name
            </label>
            <input
              id="stratName"
              type="text"
              value={stratName}
              onChange={(e) => setStratName(e.target.value)}
              className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md px-3 py-1.5"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="stratTf" className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Timeframe
            </label>
            <select
              id="stratTf"
              value={stratTf}
              onChange={(e) => setStratTf(e.target.value)}
              className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md px-3 py-1.5"
            >
              <option>1 Day</option>
              <option>4 Hours</option>
              <option>1 Hour</option>
              <option>15m</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Logical Operator
            </span>
            <div className="inline-flex rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-0.5 w-fit">
              <button
                type="button"
                onClick={() => setLogicOp('AND')}
                className={
                  logicOp === 'AND'
                    ? 'px-3 py-1 rounded-sm text-label-sm bg-primary text-on-primary cursor-pointer'
                    : 'px-3 py-1 rounded-sm text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer'
                }
              >
                AND
              </button>
              <button
                type="button"
                onClick={() => setLogicOp('OR')}
                className={
                  logicOp === 'OR'
                    ? 'px-3 py-1 rounded-sm text-label-sm bg-primary text-on-primary cursor-pointer'
                    : 'px-3 py-1 rounded-sm text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer'
                }
              >
                OR
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="stratDesc" className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Description
          </label>
          <input
            id="stratDesc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-3 py-1.5"
          />
        </div>

        {/* Summary Strip */}
        <div className="flex flex-wrap items-center gap-4 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-high/60 dark:bg-dark-surface-container-high/60 px-3 py-2 rounded">
          <span>Selected Indicators: <strong className="text-light-on-surface dark:text-dark-on-surface">EMA 9, 20, 50 + Supertrend</strong></span>
          <span>Timeframe: <strong className="text-light-on-surface dark:text-dark-on-surface">{stratTf}</strong></span>
          <span>Conditions: <strong className="text-light-on-surface dark:text-dark-on-surface">3</strong></span>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <span className="md:col-span-1 text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Rule 1
            </span>
            <select
              aria-label="Rule 1 left indicator"
              defaultValue="EMA 9"
              className="md:col-span-4 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>EMA 9</option>
              <option>EMA 20</option>
            </select>
            <select
              aria-label="Rule 1 operator"
              defaultValue="Greater Than (>)"
              className="md:col-span-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>Greater Than (&gt;)</option>
              <option>Less Than (&lt;)</option>
            </select>
            <select
              aria-label="Rule 1 right indicator"
              defaultValue="EMA 20"
              className="md:col-span-5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>EMA 20</option>
              <option>EMA 50</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <span className="md:col-span-1 text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Rule 2
            </span>
            <select
              aria-label="Rule 2 left indicator"
              defaultValue="EMA 20"
              className="md:col-span-4 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>EMA 20</option>
              <option>EMA 50</option>
            </select>
            <select
              aria-label="Rule 2 operator"
              defaultValue="Greater Than (>)"
              className="md:col-span-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>Greater Than (&gt;)</option>
              <option>Less Than (&lt;)</option>
            </select>
            <select
              aria-label="Rule 2 right indicator"
              defaultValue="EMA 50"
              className="md:col-span-5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>EMA 50</option>
              <option>EMA 200</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <span className="md:col-span-1 text-label-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Rule 3
            </span>
            <select
              aria-label="Rule 3 indicator"
              defaultValue="Supertrend (10, 3)"
              className="md:col-span-4 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>Supertrend (10, 3)</option>
            </select>
            <select
              aria-label="Rule 3 operator"
              defaultValue="Equals (=)"
              className="md:col-span-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>Equals (=)</option>
            </select>
            <select
              aria-label="Rule 3 signal"
              defaultValue="BUY"
              className="md:col-span-5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-sm px-2.5 py-1.5"
            >
              <option>BUY</option>
              <option>SELL</option>
            </select>
          </div>
        </div>

        {showPreview && (
          <div className="rounded border border-primary/40 bg-light-primary-container/30 dark:bg-dark-primary-container/30 px-3.5 py-2.5 text-body-sm">
            <strong>Preview:</strong> {stratName} ({stratTf}) — Match stocks where{' '}
            <code className="font-mono">EMA 9 &gt; EMA 20 {logicOp} EMA 20 &gt; EMA 50 {logicOp} Supertrend = BUY</code>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline dark:border-dark-outline">
          <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            EMA 9 &gt; EMA 20 {logicOp} EMA 20 &gt; EMA 50 {logicOp} Supertrend = BUY
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-label-lg font-label hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              {showPreview ? 'Hide Preview' : 'Preview Strategy'}
            </button>
            <button
              type="button"
              onClick={() => handleSave('Draft')}
              className="px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-label-lg font-label hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('Active')}
              className="px-4 py-2 rounded bg-primary text-on-primary text-label-lg font-label hover:bg-primary/90 cursor-pointer"
            >
              Create Strategy
            </button>
          </div>
        </div>
      </section>

      {/* Saved Strategies Table */}
      <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-light-outline dark:border-dark-outline">
          <h3 className="font-headline text-headline-md">Saved Strategies</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-high dark:bg-dark-surface-container-high border-b border-light-outline dark:border-dark-outline">
              <tr>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Name</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Indicators</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Timeframe</th>
                <th className="px-4 py-2.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</th>
                <th className="px-4 py-2.5 text-right text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {strategies.map((strat) => (
                <tr key={strat.id}>
                  <td className="px-4 py-2.5 font-medium text-body-md">{strat.name}</td>
                  <td className="px-4 py-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {strat.indicatorsSummary}
                  </td>
                  <td className="px-4 py-2.5 text-body-sm">{strat.timeframe}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={
                        strat.status === 'Active'
                          ? 'text-label-sm text-light-bullish dark:text-dark-bullish'
                          : 'text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }
                    >
                      {strat.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-label-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setStratName(strat.name);
                        setDescription(strat.description ?? '');
                      }}
                      className="text-primary hover:underline mr-3 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(strat)}
                      className="text-light-bearish dark:text-dark-bearish hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete Strategy"
        message={`Are you sure you want to delete "${pendingDelete?.name ?? ''}"?`}
        confirmLabel="Delete"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDeleteStrategy(pendingDelete.id);
            onNotify(`Deleted strategy "${pendingDelete.name}"`);
            setPendingDelete(null);
          }
        }}
      />
    </main>
  );
}
