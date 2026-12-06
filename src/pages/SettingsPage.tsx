import { IndicatorSettings } from '../types';

interface SettingsPageProps {
  settings: IndicatorSettings;
  onChangeSettings: (next: IndicatorSettings) => void;
}

const EMA_PERIODS = ['EMA 9', 'EMA 20', 'EMA 50', 'EMA 100', 'EMA 200'];

export default function SettingsPage({ settings, onChangeSettings }: SettingsPageProps) {
  function toggleEma(label: string) {
    onChangeSettings({
      ...settings,
      emaPeriods: {
        ...settings.emaPeriods,
        [label]: !settings.emaPeriods[label],
      },
    });
  }

  return (
    <main className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
      <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-5 flex flex-col gap-3">
        <h2 className="font-headline text-headline-md">EMA Periods</h2>
        {EMA_PERIODS.map((label, idx) => (
          <label
            key={label}
            className={`flex items-center justify-between py-2 cursor-pointer ${
              idx < EMA_PERIODS.length - 1 ? 'border-b border-light-outline dark:border-dark-outline' : ''
            }`}
          >
            <span className="text-body-md">{label}</span>
            <input
              type="checkbox"
              checked={Boolean(settings.emaPeriods[label])}
              onChange={() => toggleEma(label)}
              className="rounded border-light-outline"
            />
          </label>
        ))}
      </article>

      <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-lg p-5 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md">Supertrend Parameters</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="atrIn" className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ATR Period
            </label>
            <input
              id="atrIn"
              type="number"
              value={settings.atrPeriod}
              onChange={(e) => onChangeSettings({ ...settings, atrPeriod: Number(e.target.value) })}
              className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="multIn" className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Multiplier
            </label>
            <input
              id="multIn"
              type="number"
              value={settings.multiplier}
              onChange={(e) => onChangeSettings({ ...settings, multiplier: Number(e.target.value) })}
              className="rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5"
            />
          </div>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-light-outline dark:border-dark-outline text-body-sm">
          <span>
            Buy Signal: <strong className="text-light-bullish dark:text-dark-bullish">BUY</strong>
          </span>
          <span>
            Sell Signal: <strong className="text-light-bearish dark:text-dark-bearish">SELL</strong>
          </span>
        </div>
      </article>
    </main>
  );
}
