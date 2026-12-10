import { IndicatorSettings, Strategy, Watchlist } from '../types';

const STRATEGIES_KEY = 'stockstrategy_demo_strategies_v2';
const WATCHLISTS_KEY = 'stockstrategy_demo_watchlists_v2';
const SETTINGS_KEY = 'stockstrategy_demo_settings_v2';

export const DEFAULT_STRATEGIES: Strategy[] = [
  {
    id: 'strat-1',
    name: 'Supertrend + EMA Cross + 3MA Ribbon',
    description: 'Combines Supertrend (10,3) BUY, EMA Cross (7 > 21), and 3MA Alignment Ribbon (50/100/200).',
    timeframe: '1 Day',
    logic: 'AND',
    indicatorsSummary: 'Supertrend (10,3) + EMA Cross (7/21/50/200) + 3MA Ribbon (50/100/200)',
    rules: [
      { left: 'Supertrend (10, 3)', operator: '=', right: 'BUY' },
      { left: 'EMA 7', operator: '>', right: 'EMA 21' },
      { left: '3MA Ribbon (50/100/200)', operator: '=', right: 'Bullish' },
    ],
    status: 'Active',
    winRate: 74.2,
    createdAt: 'Today',
  },
];

export const DEFAULT_WATCHLISTS: Watchlist[] = [
  {
    id: 'wl-1',
    name: 'EMA + Supertrend Strategy',
    strategyName: 'EMA + Supertrend Bullish Strategy',
    timeframe: 'Daily',
    published: true,
    updatedAt: 'Today, 15:30 IST',
    symbols: ['RELIANCE', 'INFY', 'HDFCBANK', 'ICICIBANK', 'TATAMOTORS'],
  },
  {
    id: 'wl-2',
    name: 'Momentum Breakout',
    strategyName: 'Momentum Breakout',
    timeframe: '1 Hour',
    published: true,
    updatedAt: 'Today, 14:15 IST',
    symbols: ['SBIN', 'BHARTIARTL', 'LT', 'SUNPHARMA'],
  },
  {
    id: 'wl-3',
    name: 'Trend Reversal',
    strategyName: 'Trend Reversal',
    timeframe: 'Daily',
    published: true,
    updatedAt: 'Yesterday',
    symbols: ['WIPRO', 'ITC', 'RELIANCE'],
  },
  {
    id: 'wl-4',
    name: 'Volume Breakout',
    strategyName: 'Golden Cross 50/200',
    timeframe: 'Daily',
    published: false,
    updatedAt: 'Yesterday',
    symbols: ['INFY', 'HDFCBANK', 'LT'],
  },
];

export const DEFAULT_SETTINGS: IndicatorSettings = {
  emaPeriods: {
    'EMA 9': true,
    'EMA 20': true,
    'EMA 50': true,
    'EMA 100': true,
    'EMA 200': true,
  },
  atrPeriod: 10,
  multiplier: 3,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadStrategies(): Strategy[] {
  return readStorage<Strategy[]>(STRATEGIES_KEY, DEFAULT_STRATEGIES);
}

export function saveStrategies(strategies: Strategy[]): void {
  writeStorage(STRATEGIES_KEY, strategies);
}

export function loadWatchlists(): Watchlist[] {
  return readStorage<Watchlist[]>(WATCHLISTS_KEY, DEFAULT_WATCHLISTS);
}

export function saveWatchlists(watchlists: Watchlist[]): void {
  writeStorage(WATCHLISTS_KEY, watchlists);
}

export function loadIndicatorSettings(): IndicatorSettings {
  return readStorage<IndicatorSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
}

export function saveIndicatorSettings(settings: IndicatorSettings): void {
  writeStorage(SETTINGS_KEY, settings);
}
