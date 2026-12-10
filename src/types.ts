export type Exchange = 'NSE' | 'BSE';

export type MarketCapCategory =
  | 'Nano Cap'
  | 'Micro Cap'
  | 'Small Cap'
  | 'Mid Cap'
  | 'Large Cap'
  | 'Mega Cap';

export type MarketCapFilter =
  | 'ALL'
  | 'EXCL_NANO'
  | MarketCapCategory;

export type Timeframe = '5m' | '15m' | '30m' | '1H' | '4H' | '1D' | '1W';

export interface OHLCBar {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockItem {
  symbol: string;
  company: string;
  exchange: Exchange;
  sector: string;
  price: number;
  changePct: number;
  volume: string;
  marketCap: string;
  marketCapCategory: MarketCapCategory;
  ema9: number;
  ema20: number;
  ema50: number;
  ema200: number;
  supertrend: 'BUY' | 'SELL';
}

export interface StrategyRule {
  left: string;
  operator: '>' | '<' | '=';
  right: string;
}

export interface Strategy {
  id: string;
  name: string;
  description?: string;
  timeframe: string;
  logic: 'AND' | 'OR';
  indicatorsSummary: string;
  rules: StrategyRule[];
  status: 'Active' | 'Draft' | 'Paused';
  winRate: number;
  createdAt: string;
}

export interface Watchlist {
  id: string;
  name: string;
  strategyName: string;
  timeframe: string;
  published: boolean;
  updatedAt: string;
  symbols: string[];
}

export interface IndicatorSettings {
  emaPeriods: Record<string, boolean>;
  atrPeriod: number;
  multiplier: number;
}

export type PageId =
  | 'overview'
  | 'stocks'
  | 'scanner'
  | 'indicators'
  | 'strategies'
  | 'watchlists'
  | 'published-strategies'
  | 'settings'
  | 'user-watchlists'
  | 'user-stock-detail';
