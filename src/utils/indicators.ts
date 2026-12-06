import { OHLCBar } from '../types';

/**
 * Calculates Exponential Moving Average (EMA) for a series of closing prices.
 */
export function calculateEMA(closes: number[], period: number): number[] {
  if (closes.length === 0 || period <= 0) return [];
  const k = 2 / (period + 1);
  const ema: number[] = [closes[0]];

  for (let i = 1; i < closes.length; i++) {
    const value = closes[i] * k + ema[i - 1] * (1 - k);
    ema.push(Number(value.toFixed(2)));
  }

  return ema;
}

/**
 * Calculates Supertrend (ATR-based trend-following indicator) on OHLC bars.
 */
export function calculateSupertrend(
  bars: OHLCBar[],
  atrPeriod = 10,
  multiplier = 3
): { signals: ('BUY' | 'SELL')[]; latestSignal: 'BUY' | 'SELL' } {
  if (bars.length === 0) {
    return { signals: [], latestSignal: 'BUY' };
  }

  const trueRanges: number[] = bars.map((bar, idx) => {
    if (idx === 0) return bar.high - bar.low;
    const prevClose = bars[idx - 1].close;
    return Math.max(
      bar.high - bar.low,
      Math.abs(bar.high - prevClose),
      Math.abs(bar.low - prevClose)
    );
  });

  const atr: number[] = [];
  for (let i = 0; i < trueRanges.length; i++) {
    const start = Math.max(0, i - atrPeriod + 1);
    const slice = trueRanges.slice(start, i + 1);
    const avg = slice.reduce((acc, v) => acc + v, 0) / slice.length;
    atr.push(avg);
  }

  const signals: ('BUY' | 'SELL')[] = [];
  let upperBand = 0;
  let lowerBand = 0;
  let trend: 'BUY' | 'SELL' = 'BUY';

  for (let i = 0; i < bars.length; i++) {
    const hl2 = (bars[i].high + bars[i].low) / 2;
    const basicUpper = hl2 + multiplier * atr[i];
    const basicLower = hl2 - multiplier * atr[i];

    if (i === 0) {
      upperBand = basicUpper;
      lowerBand = basicLower;
      trend = bars[i].close >= hl2 ? 'BUY' : 'SELL';
    } else {
      upperBand = basicUpper < upperBand || bars[i - 1].close > upperBand ? basicUpper : upperBand;
      lowerBand = basicLower > lowerBand || bars[i - 1].close < lowerBand ? basicLower : lowerBand;

      if (trend === 'BUY' && bars[i].close < lowerBand) {
        trend = 'SELL';
      } else if (trend === 'SELL' && bars[i].close > upperBand) {
        trend = 'BUY';
      }
    }

    signals.push(trend);
  }

  return {
    signals,
    latestSignal: signals[signals.length - 1] ?? 'BUY',
  };
}

/**
 * Generates deterministic simulated OHLC bars for any stock symbol.
 */
export function generateSimulatedOHLC(basePrice: number, count = 40, seed = 1): OHLCBar[] {
  const bars: OHLCBar[] = [];
  let price = basePrice * 0.92;

  for (let i = 0; i < count; i++) {
    const wave = Math.sin((i + seed) * 0.45) * 0.012 + ((i % 5) - 1.8) * 0.003;
    const open = Number(price.toFixed(2));
    const close = Number((open * (1 + wave)).toFixed(2));
    const high = Number((Math.max(open, close) * 1.008).toFixed(2));
    const low = Number((Math.min(open, close) * 0.992).toFixed(2));
    bars.push({
      time: `Day ${i + 1}`,
      open,
      high,
      low,
      close,
      volume: Math.round(1_200_000 + ((i * 137_500 + seed * 41_000) % 7_500_000)),
    });
    price = close;
  }

  return bars;
}
