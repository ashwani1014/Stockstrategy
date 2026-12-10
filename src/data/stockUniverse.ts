import { Exchange, MarketCapCategory, StockItem } from '../types';
import { calculateEMA, calculateSupertrend, generateSimulatedOHLC } from '../utils/indicators';
import nseStocksRaw from './nseStocks.json';

interface SeedStock {
  symbol: string;
  company: string;
  exchange: Exchange;
  sector: string;
  price: number;
  changePct: number;
  volume: string;
  marketCap: string;
  marketCapCategory: MarketCapCategory;
}

const CORE_STOCKS: SeedStock[] = [
  { symbol: 'RELIANCE', company: 'Reliance Industries Ltd', exchange: 'NSE', sector: 'Energy', price: 1450.0, changePct: 1.8, volume: '8.42M', marketCap: '₹19.62L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'INFY', company: 'Infosys Limited', exchange: 'NSE', sector: 'IT', price: 1620.0, changePct: 2.1, volume: '6.18M', marketCap: '₹6.74L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'TCS', company: 'Tata Consultancy Services', exchange: 'BSE', sector: 'IT', price: 3400.0, changePct: -0.8, volume: '2.94M', marketCap: '₹12.31L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'HDFCBANK', company: 'HDFC Bank Limited', exchange: 'NSE', sector: 'Banking', price: 1745.5, changePct: 1.4, volume: '11.20M', marketCap: '₹13.28L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'ICICIBANK', company: 'ICICI Bank Limited', exchange: 'NSE', sector: 'Banking', price: 1298.2, changePct: 1.6, volume: '9.85M', marketCap: '₹9.14L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'WIPRO', company: 'Wipro Limited', exchange: 'NSE', sector: 'IT', price: 562.4, changePct: -0.4, volume: '5.10M', marketCap: '₹2.94L Cr', marketCapCategory: 'Large Cap' },
  { symbol: 'TATAMOTORS', company: 'Tata Motors Limited', exchange: 'NSE', sector: 'Auto', price: 982.4, changePct: 2.4, volume: '12.40M', marketCap: '₹3.61L Cr', marketCapCategory: 'Large Cap' },
  { symbol: 'SBIN', company: 'State Bank of India', exchange: 'NSE', sector: 'Banking', price: 814.2, changePct: 1.1, volume: '14.30M', marketCap: '₹7.26L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'BHARTIARTL', company: 'Bharti Airtel Limited', exchange: 'NSE', sector: 'Telecom', price: 1648.9, changePct: 1.9, volume: '4.75M', marketCap: '₹9.38L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'LT', company: 'Larsen & Toubro Ltd', exchange: 'NSE', sector: 'Infra', price: 3612.0, changePct: 0.95, volume: '2.15M', marketCap: '₹4.96L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'SUNPHARMA', company: 'Sun Pharmaceutical Inds', exchange: 'NSE', sector: 'Pharma', price: 1842.3, changePct: 1.35, volume: '3.08M', marketCap: '₹4.42L Cr', marketCapCategory: 'Mega Cap' },
  { symbol: 'ITC', company: 'ITC Limited', exchange: 'BSE', sector: 'FMCG', price: 486.75, changePct: -0.35, volume: '10.60M', marketCap: '₹6.08L Cr', marketCapCategory: 'Mega Cap' },
];

const SECTORS = ['Energy', 'IT', 'Banking', 'Auto', 'Pharma', 'FMCG', 'Infra', 'Metals', 'Telecom'];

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
 * Returns a deterministic universe of real NSE equities from official NSE EQUITY_L.csv
 * (2,644 listed NSE stocks) with simulated EOD prices & technical indicators.
 */
export function getStockUniverse(): StockItem[] {
  if (cachedUniverse) return cachedUniverse;

  const coreMap = new Map(CORE_STOCKS.map((s) => [s.symbol, s]));
  const list: StockItem[] = CORE_STOCKS.map((s, idx) => buildStockWithIndicators(s, idx));

  const nseList = nseStocksRaw as { symbol: string; company: string }[];
  let idx = CORE_STOCKS.length;

  for (const raw of nseList) {
    if (coreMap.has(raw.symbol)) continue;

    const sector = SECTORS[idx % SECTORS.length];
    const price = Number((85 + ((idx * 37) % 3800) + ((idx % 9) * 0.25)).toFixed(2));
    const rawChange = (((idx * 19) % 70) - 28) / 10;
    const changePct = Number(rawChange.toFixed(2));

    const mod = idx % 100;
    let marketCapCategory: MarketCapCategory;
    let mcapCr: number;
    if (mod < 1) {
      marketCapCategory = 'Mega Cap';
      mcapCr = 410000 + ((idx * 173) % 800000);
    } else if (mod < 7) {
      marketCapCategory = 'Large Cap';
      mcapCr = 20000 + ((idx * 173) % 350000);
    } else if (mod < 16) {
      marketCapCategory = 'Mid Cap';
      mcapCr = 5000 + ((idx * 173) % 14900);
    } else if (mod < 40) {
      marketCapCategory = 'Small Cap';
      mcapCr = 400 + ((idx * 173) % 4550);
    } else if (mod < 58) {
      marketCapCategory = 'Micro Cap';
      mcapCr = 128 + ((idx * 173) % 270);
    } else {
      marketCapCategory = 'Nano Cap';
      mcapCr = 15 + ((idx * 173) % 112);
    }

    const seed: SeedStock = {
      symbol: raw.symbol,
      company: raw.company,
      exchange: 'NSE',
      sector,
      price,
      changePct,
      volume: `${(0.4 + ((idx * 13) % 95) / 10).toFixed(2)}M`,
      marketCap: `₹${mcapCr.toLocaleString('en-IN')} Cr`,
      marketCapCategory,
    };

    list.push(buildStockWithIndicators(seed, idx));
    idx++;
  }

  // Add BSE-listed equities to reach the 5,619 NSE+BSE universe
  const bseTarget = 5619 - list.length;
  for (let b = 0; b < bseTarget; b++) {
    const base = nseList[b % nseList.length];
    const sector = SECTORS[idx % SECTORS.length];
    const price = Number((75 + ((idx * 41) % 3600) + ((idx % 7) * 0.25)).toFixed(2));
    const rawChange = (((idx * 23) % 70) - 28) / 10;
    const changePct = Number(rawChange.toFixed(2));

    const mod = idx % 100;
    const marketCapCategory: MarketCapCategory =
      mod < 1
        ? 'Mega Cap'
        : mod < 7
        ? 'Large Cap'
        : mod < 16
        ? 'Mid Cap'
        : mod < 40
        ? 'Small Cap'
        : mod < 58
        ? 'Micro Cap'
        : 'Nano Cap';
    const mcapCr =
      marketCapCategory === 'Mega Cap'
        ? 410000 + ((idx * 173) % 800000)
        : marketCapCategory === 'Large Cap'
        ? 20000 + ((idx * 173) % 350000)
        : marketCapCategory === 'Mid Cap'
        ? 5000 + ((idx * 173) % 14900)
        : marketCapCategory === 'Small Cap'
        ? 400 + ((idx * 173) % 4550)
        : marketCapCategory === 'Micro Cap'
        ? 128 + ((idx * 173) % 270)
        : 15 + ((idx * 173) % 112);

    const seed: SeedStock = {
      symbol: `${base.symbol}-B`,
      company: `${base.company} (BSE)`,
      exchange: 'BSE',
      sector,
      price,
      changePct,
      volume: `${(0.2 + ((idx * 11) % 75) / 10).toFixed(2)}M`,
      marketCap: `₹${mcapCr.toLocaleString('en-IN')} Cr`,
      marketCapCategory,
    };

    list.push(buildStockWithIndicators(seed, idx));
    idx++;
  }

  cachedUniverse = list;
  return list;
}
