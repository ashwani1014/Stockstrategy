import { Exchange, StockItem } from '../types';
import { calculateEMA, calculateSupertrend, generateSimulatedOHLC } from '../utils/indicators';

interface SeedStock {
  symbol: string;
  company: string;
  exchange: Exchange;
  sector: string;
  price: number;
  changePct: number;
  volume: string;
  marketCap: string;
}

const CORE_STOCKS: SeedStock[] = [
  { symbol: 'RELIANCE', company: 'Reliance Industries Ltd', exchange: 'NSE', sector: 'Energy', price: 1450.0, changePct: 1.8, volume: '8.42M', marketCap: '₹19.62L Cr' },
  { symbol: 'INFY', company: 'Infosys Limited', exchange: 'NSE', sector: 'IT', price: 1620.0, changePct: 2.1, volume: '6.18M', marketCap: '₹6.74L Cr' },
  { symbol: 'TCS', company: 'Tata Consultancy Services', exchange: 'BSE', sector: 'IT', price: 3400.0, changePct: -0.8, volume: '2.94M', marketCap: '₹12.31L Cr' },
  { symbol: 'HDFCBANK', company: 'HDFC Bank Limited', exchange: 'NSE', sector: 'Banking', price: 1745.5, changePct: 1.4, volume: '11.20M', marketCap: '₹13.28L Cr' },
  { symbol: 'ICICIBANK', company: 'ICICI Bank Limited', exchange: 'NSE', sector: 'Banking', price: 1298.2, changePct: 1.6, volume: '9.85M', marketCap: '₹9.14L Cr' },
  { symbol: 'WIPRO', company: 'Wipro Limited', exchange: 'NSE', sector: 'IT', price: 562.4, changePct: -0.4, volume: '5.10M', marketCap: '₹2.94L Cr' },
  { symbol: 'TATAMOTORS', company: 'Tata Motors Limited', exchange: 'NSE', sector: 'Auto', price: 982.4, changePct: 2.4, volume: '12.40M', marketCap: '₹3.61L Cr' },
  { symbol: 'SBIN', company: 'State Bank of India', exchange: 'NSE', sector: 'Banking', price: 814.2, changePct: 1.1, volume: '14.30M', marketCap: '₹7.26L Cr' },
  { symbol: 'BHARTIARTL', company: 'Bharti Airtel Limited', exchange: 'NSE', sector: 'Telecom', price: 1648.9, changePct: 1.9, volume: '4.75M', marketCap: '₹9.38L Cr' },
  { symbol: 'LT', company: 'Larsen & Toubro Ltd', exchange: 'NSE', sector: 'Infra', price: 3612.0, changePct: 0.95, volume: '2.15M', marketCap: '₹4.96L Cr' },
  { symbol: 'SUNPHARMA', company: 'Sun Pharmaceutical Inds', exchange: 'NSE', sector: 'Pharma', price: 1842.3, changePct: 1.35, volume: '3.08M', marketCap: '₹4.42L Cr' },
  { symbol: 'ITC', company: 'ITC Limited', exchange: 'BSE', sector: 'FMCG', price: 486.75, changePct: -0.35, volume: '10.60M', marketCap: '₹6.08L Cr' },
];

const SECTORS = ['Energy', 'IT', 'Banking', 'Auto', 'Pharma', 'FMCG', 'Infra', 'Metals', 'Telecom'];
const PREFIXES = ['IND', 'BHARAT', 'APEX', 'ZENITH', 'NOVA', 'SHREE', 'METRO', 'PRIME', 'ALPHA', 'SURYA'];

function buildStockWithIndicators(seed: SeedStock, index: number): StockItem {
  const bars = generateSimulatedOHLC(seed.price, 35, index + 1);
  const closes = bars.map((b) => b.close);
  const ema9Arr = calculateEMA(closes, 9);
  const ema20Arr = calculateEMA(closes, 20);
  const ema50Arr = calculateEMA(closes, 50);
  const ema200Arr = calculateEMA(closes, 200);
  const { latestSignal } = calculateSupertrend(bars, 10, 3);

  return {
    ...seed,
    ema9: ema9Arr[ema9Arr.length - 1] ?? seed.price,
    ema20: ema20Arr[ema20Arr.length - 1] ?? seed.price,
    ema50: ema50Arr[ema50Arr.length - 1] ?? seed.price,
    ema200: ema200Arr[ema200Arr.length - 1] ?? seed.price,
    supertrend: seed.changePct >= 0 ? 'BUY' : latestSignal,
  };
}

let cachedUniverse: StockItem[] | null = null;

/**
 * Returns a deterministic simulated universe of 5,000 Indian equities (NSE/BSE).
 */
export function getStockUniverse(): StockItem[] {
  if (cachedUniverse) return cachedUniverse;

  const list: StockItem[] = CORE_STOCKS.map((s, idx) => buildStockWithIndicators(s, idx));

  for (let i = CORE_STOCKS.length; i < 5000; i++) {
    const prefix = PREFIXES[i % PREFIXES.length];
    const sector = SECTORS[i % SECTORS.length];
    const exchange: Exchange = i % 3 === 0 ? 'BSE' : 'NSE';
    const price = Number((120 + ((i * 37) % 3800) + ((i % 9) * 0.25)).toFixed(2));
    const rawChange = (((i * 19) % 70) - 28) / 10;
    const changePct = Number(rawChange.toFixed(2));

    const seed: SeedStock = {
      symbol: `${prefix}${i + 1}`,
      company: `${prefix} ${sector} Industries Ltd`,
      exchange,
      sector,
      price,
      changePct,
      volume: `${(0.4 + ((i * 13) % 95) / 10).toFixed(2)}M`,
      marketCap: `₹${(1200 + ((i * 173) % 95000)).toLocaleString('en-IN')} Cr`,
    };

    list.push(buildStockWithIndicators(seed, i));
  }

  cachedUniverse = list;
  return list;
}
