import { IndicatorSettings, Strategy, Watchlist } from '../types';

const STRATEGIES_KEY = 'stockstrategy_demo_strategies_v1';
const WATCHLISTS_KEY = 'stockstrategy_demo_watchlists_v1';
const SETTINGS_KEY = 'stockstrategy_demo_settings_v1';

export const DEFAULT_STRATEGIES: Strategy[] = [
  {
    id: 'strat-1',
    name: 'EMA + Supertrend Buy Strategy',
    timeframe: '1 Day',
    logic: 'AND',
    indicatorsSummary: 'EMA 9, 20, 50 + Supertrend',
    rules: [
      { left: 'EMA 9', operator: '>', right: 'EMA 20' },
      { left: 'EMA 20', operator: '>', right: 'EMA 50' },
      { left: 'Supertrend (10, 3)', operator: '=', right: 'BUY' },
    ],
    status: 'Active',
    winRate: 74.2,
    createdAt: 'Today',
  },
  {
    id: 'strat-2',
    name: 'Breakout Strategy',
    timeframe: '1 Hour',
    logic: 'AND',
    indicatorsSummary: 'EMA 20 + Supertrend',
    rules: [
      { left: 'EMA 20', operator: '>', right: 'EMA 50' },
      { left: 'Supertrend (10, 3)', operator: '=', right: 'BUY' },
    ],
    status: 'Active',
    winRate: 66.8,
    createdAt: 'Today',
  },
  {
    id: 'strat-3',
    name: 'Golden Cross 50/200',
    timeframe: '1 Day',
    logic: 'AND',
    indicatorsSummary: 'EMA 50, 200',
    rules: [{ left: 'EMA 50', operator: '>', right: 'EMA 200' }],
    status: 'Active',
    winRate: 61.5,
    createdAt: 'Yesterday',
  },
];

export const DEFAULT_WATCHLISTS: Watchlist[] = [
  {
    id: 'wl-1',
    name: 'EMA + Supertrend Strategy',
    strategyName: 'EMA + Supertrend Buy (1D)',
    timeframe: 'Daily',
    published: true,
    updatedAt: 'Today',
    symbols: ['RELIANCE', 'INFY', 'HDFCBANK', 'ICICIBANK', 'TATAMOTORS'],
  },
  {
    id: 'wl-2',
    name: 'Breakout Strategy',
    strategyName: 'Breakout 1H',
    timeframe: '1 Hour',
    published: true,
    updatedAt: 'Today',
    symbols: ['SBIN', 'BHARTIARTL', 'LT', 'SUNPHARMA'],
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
