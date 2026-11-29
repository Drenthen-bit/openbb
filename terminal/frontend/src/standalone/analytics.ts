// Port of backend/odp_terminal/analytics.py for the standalone build.
import { macd, rsi, sma } from "../lib/indicators";

type Bar = { date: string; open: number; high: number; low: number; close: number; volume: number };

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const pstdev = (xs: number[]) => {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};
const ret = (c: number[], n: number) => (c.length > n && c[c.length - n - 1] ? c[c.length - 1] / c[c.length - n - 1] - 1 : null);

export function computeInsights(symbol: string, bars: Bar[]) {
  if (bars.length < 30) return { symbol, stats: {}, signals: [], score: 0, bias: "insufficient data" };
  const closes = bars.map((b) => b.close);
  const highs = bars.map((b) => b.high);
  const lows = bars.map((b) => b.low);
  const vols = bars.map((b) => b.volume);
  const last = closes[closes.length - 1];
  const s20 = sma(closes, 20).at(-1);
  const s50 = sma(closes, 50).at(-1);
  const s200 = sma(closes, 200).at(-1);
  const r = rsi(closes).at(-1);
  const m = macd(closes);
  const rets = closes.slice(1).map((c, i) => c / closes[i] - 1);
  const vol20 = rets.length >= 20 ? pstdev(rets.slice(-20)) * Math.sqrt(252) : null;
  const vol252 = rets.length >= 60 ? pstdev(rets.slice(-252)) * Math.sqrt(252) : null;
  const hi52 = Math.max(...highs.slice(-252));
  const lo52 = Math.min(...lows.slice(-252));
  const pos52 = hi52 > lo52 ? (last - lo52) / (hi52 - lo52) : null;
  const trs = closes.slice(1).map((_, j) => {
    const i = j + 1;
    return Math.max(highs[i] - lows[i], Math.abs(highs[i] - closes[i - 1]), Math.abs(lows[i] - closes[i - 1]));
  });
  const atr = trs.length > 14 ? mean(trs.slice(-14)) : null;
  const avgVol = vols.length > 21 ? mean(vols.slice(-21, -1)) : null;
  const volRatio = avgVol ? vols[vols.length - 1] / avgVol : null;
  const sd20 = pstdev(closes.slice(-20));
  let peak = -Infinity;
  let mdd = 0;
  for (const c of closes.slice(-252)) {
    peak = Math.max(peak, c);
    mdd = Math.min(mdd, c / peak - 1);
  }
  const year = bars[bars.length - 1].date.slice(0, 4);
  const ytdBase = bars.find((b) => b.date.slice(0, 4) === year)?.close;
  const stats: Record<string, number | null | undefined> = {
    last,
    return_1d: ret(closes, 1),
    return_1w: ret(closes, 5),
    return_1m: ret(closes, 21),
    return_3m: ret(closes, 63),
    return_ytd: ytdBase ? last / ytdBase - 1 : null,
    return_1y: ret(closes, 252),
    sma20: s20,
    sma50: s50,
    sma200: s200,
    rsi14: r,
    macd: m.line.at(-1),
    macd_signal: m.signal.at(-1),
    macd_hist: m.hist.at(-1),
    realized_vol_20d: vol20,
    realized_vol_1y: vol252,
    high_52w: hi52,
    low_52w: lo52,
    range_position_52w: pos52,
    atr14: atr,
    volume_ratio: volRatio,
    max_drawdown_1y: mdd,
    bollinger_upper: s20 !== undefined ? s20 + 2 * sd20 : null,
    bollinger_lower: s20 !== undefined ? s20 - 2 * sd20 : null,
  };
  const signals: { type: string; text: string; weight: number }[] = [];
  const add = (type: string, text: string, weight: number) => signals.push({ type, text, weight });
  if (s50 && s200) {
    if (s50 > s200 && last > s50) add("bullish", "Price above a rising trend stack (50D > 200D, price > 50D).", 2);
    else if (s50 < s200 && last < s50) add("bearish", "Price below a falling trend stack (50D < 200D, price < 50D).", -2);
    const p50 = sma(closes.slice(0, -5), 50).at(-1);
    const p200 = sma(closes.slice(0, -5), 200).at(-1);
    if (p50 && p200) {
      if (p50 <= p200 && s50 > s200) add("bullish", "Golden cross: 50-day SMA crossed above the 200-day in the last week.", 2);
      if (p50 >= p200 && s50 < s200) add("bearish", "Death cross: 50-day SMA crossed below the 200-day in the last week.", -2);
    }
  }
  if (r !== undefined) {
    if (r >= 70) add("bearish", `RSI(14) at ${r.toFixed(0)} — overbought territory; pullback risk.`, -1);
    else if (r <= 30) add("bullish", `RSI(14) at ${r.toFixed(0)} — oversold; mean-reversion bounce possible.`, 1);
    else add("neutral", `RSI(14) at ${r.toFixed(0)} — momentum neutral.`, 0);
  }
  const h = m.hist;
  const h1 = h.at(-1);
  const h2 = h.at(-2);
  if (h1 !== undefined && h2 !== undefined) {
    if (h2 < 0 && h1 >= 0) add("bullish", "MACD crossed above its signal line.", 1);
    else if (h2 > 0 && h1 <= 0) add("bearish", "MACD crossed below its signal line.", -1);
  }
  if (pos52 !== null) {
    if (pos52 >= 0.95) add("bullish", "Trading within 5% of its 52-week high range — strong relative position.", 1);
    else if (pos52 <= 0.05) add("bearish", "Trading near the bottom of its 52-week range.", -1);
  }
  if (vol20 && vol252) {
    if (vol20 > vol252 * 1.5) add("neutral", `Short-term volatility elevated: 20D ${(vol20 * 100).toFixed(0)}% vs 1Y ${(vol252 * 100).toFixed(0)}%.`, 0);
    else if (vol20 < vol252 * 0.6) add("neutral", `Volatility compressed: 20D ${(vol20 * 100).toFixed(0)}% vs 1Y ${(vol252 * 100).toFixed(0)}% — watch for a range break.`, 0);
  }
  if (volRatio && volRatio > 2) add("neutral", `Volume running ${volRatio.toFixed(1)}x its 20-day average.`, 0);
  if (stats.bollinger_upper && last > stats.bollinger_upper) add("bearish", "Closed above the upper Bollinger Band (stretched).", -1);
  else if (stats.bollinger_lower && last < stats.bollinger_lower) add("bullish", "Closed below the lower Bollinger Band (stretched to downside).", 1);
  const score = signals.reduce((a, s) => a + s.weight, 0);
  return { symbol, stats, signals, score, bias: score >= 2 ? "bullish" : score <= -2 ? "bearish" : "neutral" };
}

export function correlationMatrix(series: Record<string, number[]>) {
  const syms = Object.keys(series);
  const rets: Record<string, number[]> = {};
  for (const s of syms) rets[s] = series[s].slice(1).map((c, i) => c / series[s][i] - 1);
  const n = Math.min(...syms.map((s) => rets[s].length));
  const matrix = syms.map((a) =>
    syms.map((b) => {
      if (n < 5) return null;
      const x = rets[a].slice(-n);
      const y = rets[b].slice(-n);
      const mx = mean(x);
      const my = mean(y);
      let cov = 0;
      let sx = 0;
      let sy = 0;
      for (let i = 0; i < n; i++) {
        cov += (x[i] - mx) * (y[i] - my);
        sx += (x[i] - mx) ** 2;
        sy += (y[i] - my) ** 2;
      }
      return sx && sy ? cov / Math.sqrt(sx * sy) : null;
    }),
  );
  return { symbols: syms, matrix, observations: n };
}
