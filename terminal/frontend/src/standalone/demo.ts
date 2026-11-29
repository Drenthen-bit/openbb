// In-browser port of the server's demo data engine (backend/odp_terminal/demo.py).
// Everything here is synthetic and deterministic per symbol and per minute.

type Row = Record<string, any>;

// symbol: [name, sector, industry, exchange, reference price, annual vol, shares out (m)]
export const UNIVERSE: Record<string, [string, string, string, string, number, number, number]> = {
  AAPL: ["Apple Inc.", "Technology", "Consumer Electronics", "NASDAQ", 228, 0.26, 15200],
  MSFT: ["Microsoft Corporation", "Technology", "Software", "NASDAQ", 430, 0.24, 7430],
  NVDA: ["NVIDIA Corporation", "Technology", "Semiconductors", "NASDAQ", 135, 0.48, 24500],
  GOOGL: ["Alphabet Inc. Class A", "Communication Services", "Internet Content", "NASDAQ", 172, 0.28, 12200],
  AMZN: ["Amazon.com, Inc.", "Consumer Cyclical", "Internet Retail", "NASDAQ", 195, 0.31, 10500],
  META: ["Meta Platforms, Inc.", "Communication Services", "Internet Content", "NASDAQ", 560, 0.36, 2530],
  TSLA: ["Tesla, Inc.", "Consumer Cyclical", "Auto Manufacturers", "NASDAQ", 250, 0.58, 3200],
  AVGO: ["Broadcom Inc.", "Technology", "Semiconductors", "NASDAQ", 170, 0.4, 4650],
  AMD: ["Advanced Micro Devices, Inc.", "Technology", "Semiconductors", "NASDAQ", 150, 0.5, 1620],
  INTC: ["Intel Corporation", "Technology", "Semiconductors", "NASDAQ", 22, 0.45, 4300],
  NFLX: ["Netflix, Inc.", "Communication Services", "Entertainment", "NASDAQ", 700, 0.38, 430],
  ADBE: ["Adobe Inc.", "Technology", "Software", "NASDAQ", 510, 0.33, 445],
  CRM: ["Salesforce, Inc.", "Technology", "Software", "NYSE", 290, 0.32, 960],
  ORCL: ["Oracle Corporation", "Technology", "Software", "NYSE", 170, 0.3, 2770],
  JPM: ["JPMorgan Chase & Co.", "Financial Services", "Banks", "NYSE", 220, 0.22, 2840],
  BAC: ["Bank of America Corporation", "Financial Services", "Banks", "NYSE", 40, 0.26, 7800],
  GS: ["The Goldman Sachs Group, Inc.", "Financial Services", "Capital Markets", "NYSE", 510, 0.27, 315],
  MS: ["Morgan Stanley", "Financial Services", "Capital Markets", "NYSE", 105, 0.27, 1620],
  V: ["Visa Inc.", "Financial Services", "Credit Services", "NYSE", 280, 0.19, 1960],
  MA: ["Mastercard Incorporated", "Financial Services", "Credit Services", "NYSE", 500, 0.2, 925],
  "BRK.B": ["Berkshire Hathaway Inc. Class B", "Financial Services", "Insurance", "NYSE", 460, 0.16, 2160],
  XOM: ["Exxon Mobil Corporation", "Energy", "Oil & Gas Integrated", "NYSE", 118, 0.24, 4400],
  CVX: ["Chevron Corporation", "Energy", "Oil & Gas Integrated", "NYSE", 150, 0.24, 1800],
  JNJ: ["Johnson & Johnson", "Healthcare", "Drug Manufacturers", "NYSE", 158, 0.16, 2400],
  UNH: ["UnitedHealth Group Incorporated", "Healthcare", "Healthcare Plans", "NYSE", 580, 0.24, 920],
  LLY: ["Eli Lilly and Company", "Healthcare", "Drug Manufacturers", "NYSE", 880, 0.32, 950],
  PFE: ["Pfizer Inc.", "Healthcare", "Drug Manufacturers", "NYSE", 29, 0.22, 5660],
  MRK: ["Merck & Co., Inc.", "Healthcare", "Drug Manufacturers", "NYSE", 110, 0.2, 2530],
  WMT: ["Walmart Inc.", "Consumer Defensive", "Discount Stores", "NYSE", 80, 0.17, 8040],
  PG: ["The Procter & Gamble Company", "Consumer Defensive", "Household Products", "NYSE", 170, 0.15, 2350],
  KO: ["The Coca-Cola Company", "Consumer Defensive", "Beverages", "NYSE", 70, 0.14, 4310],
  PEP: ["PepsiCo, Inc.", "Consumer Defensive", "Beverages", "NASDAQ", 170, 0.15, 1370],
  COST: ["Costco Wholesale Corporation", "Consumer Defensive", "Discount Stores", "NASDAQ", 880, 0.2, 443],
  HD: ["The Home Depot, Inc.", "Consumer Cyclical", "Home Improvement", "NYSE", 390, 0.21, 990],
  MCD: ["McDonald's Corporation", "Consumer Cyclical", "Restaurants", "NYSE", 290, 0.16, 717],
  NKE: ["NIKE, Inc.", "Consumer Cyclical", "Footwear", "NYSE", 80, 0.3, 1500],
  DIS: ["The Walt Disney Company", "Communication Services", "Entertainment", "NYSE", 95, 0.27, 1810],
  BA: ["The Boeing Company", "Industrials", "Aerospace & Defense", "NYSE", 160, 0.34, 615],
  CAT: ["Caterpillar Inc.", "Industrials", "Farm & Heavy Machinery", "NYSE", 370, 0.27, 485],
  GE: ["GE Aerospace", "Industrials", "Aerospace & Defense", "NYSE", 180, 0.29, 1090],
  UPS: ["United Parcel Service, Inc.", "Industrials", "Integrated Freight", "NYSE", 130, 0.25, 855],
  LIN: ["Linde plc", "Basic Materials", "Specialty Chemicals", "NASDAQ", 460, 0.17, 478],
  NEE: ["NextEra Energy, Inc.", "Utilities", "Utilities Regulated", "NYSE", 78, 0.24, 2050],
  PLD: ["Prologis, Inc.", "Real Estate", "REIT Industrial", "NYSE", 120, 0.27, 926],
  SPY: ["SPDR S&P 500 ETF Trust", "ETF", "Large Blend", "NYSEARCA", 570, 0.15, 960],
  QQQ: ["Invesco QQQ Trust", "ETF", "Large Growth", "NASDAQ", 490, 0.19, 580],
  IWM: ["iShares Russell 2000 ETF", "ETF", "Small Blend", "NYSEARCA", 220, 0.22, 330],
  DIA: ["SPDR Dow Jones Industrial Average ETF", "ETF", "Large Value", "NYSEARCA", 420, 0.14, 120],
  TLT: ["iShares 20+ Year Treasury Bond ETF", "ETF", "Long Government", "NASDAQ", 95, 0.16, 590],
  GLD: ["SPDR Gold Shares", "ETF", "Commodities Focused", "NYSEARCA", 245, 0.14, 300],
  XLE: ["Energy Select Sector SPDR Fund", "ETF", "Equity Energy", "NYSEARCA", 92, 0.23, 400],
  XLF: ["Financial Select Sector SPDR Fund", "ETF", "Financial", "NYSEARCA", 46, 0.19, 900],
  XLK: ["Technology Select Sector SPDR Fund", "ETF", "Technology", "NYSEARCA", 230, 0.21, 300],
};

export const INDICES: Record<string, [string, string, number, number]> = {
  SPX: ["S&P 500 Index", "Americas", 5800, 0.15],
  NDX: ["Nasdaq 100 Index", "Americas", 20500, 0.19],
  DJI: ["Dow Jones Industrial Average", "Americas", 42500, 0.14],
  RUT: ["Russell 2000 Index", "Americas", 2250, 0.22],
  VIX: ["Cboe Volatility Index", "Americas", 16.5, 0.85],
  TSX: ["S&P/TSX Composite", "Americas", 24300, 0.12],
  BVSP: ["Ibovespa", "Americas", 129000, 0.2],
  UKX: ["FTSE 100", "EMEA", 8250, 0.13],
  DAX: ["DAX 40", "EMEA", 19200, 0.16],
  CAC: ["CAC 40", "EMEA", 7400, 0.16],
  SX5E: ["Euro Stoxx 50", "EMEA", 4900, 0.16],
  SMI: ["Swiss Market Index", "EMEA", 12100, 0.12],
  AEX: ["AEX Index", "EMEA", 890, 0.15],
  NKY: ["Nikkei 225", "APAC", 38500, 0.2],
  HSI: ["Hang Seng Index", "APAC", 20100, 0.25],
  SHCOMP: ["Shanghai Composite", "APAC", 3300, 0.2],
  AS51: ["S&P/ASX 200", "APAC", 8200, 0.12],
  KOSPI: ["KOSPI Composite", "APAC", 2600, 0.18],
  SENSEX: ["BSE Sensex", "APAC", 80000, 0.14],
};

export const FX: Record<string, [string, number, number]> = {
  EURUSD: ["Euro / US Dollar", 1.08, 0.07],
  GBPUSD: ["British Pound / US Dollar", 1.28, 0.08],
  USDJPY: ["US Dollar / Japanese Yen", 150, 0.1],
  USDCHF: ["US Dollar / Swiss Franc", 0.88, 0.08],
  AUDUSD: ["Australian Dollar / US Dollar", 0.66, 0.1],
  USDCAD: ["US Dollar / Canadian Dollar", 1.38, 0.06],
  NZDUSD: ["New Zealand Dollar / US Dollar", 0.6, 0.1],
  USDCNH: ["US Dollar / Chinese Yuan (Offshore)", 7.15, 0.04],
  USDMXN: ["US Dollar / Mexican Peso", 19.8, 0.14],
  EURGBP: ["Euro / British Pound", 0.845, 0.06],
};

export const CRYPTO: Record<string, [string, number, number]> = {
  BTCUSD: ["Bitcoin", 92000, 0.55],
  ETHUSD: ["Ethereum", 3300, 0.7],
  SOLUSD: ["Solana", 230, 0.9],
  XRPUSD: ["XRP", 1.1, 0.9],
  ADAUSD: ["Cardano", 0.75, 0.95],
  DOGEUSD: ["Dogecoin", 0.38, 1.1],
};

export const COMMODITIES: Record<string, [string, string, number, number]> = {
  CL: ["WTI Crude Oil", "USD/bbl", 70, 0.35],
  BZ: ["Brent Crude Oil", "USD/bbl", 74, 0.33],
  NG: ["Natural Gas", "USD/MMBtu", 3.1, 0.6],
  GC: ["Gold", "USD/oz", 2650, 0.15],
  SI: ["Silver", "USD/oz", 31, 0.28],
  HG: ["Copper", "USD/lb", 4.1, 0.24],
  ZC: ["Corn", "USc/bu", 430, 0.25],
  ZW: ["Wheat", "USc/bu", 560, 0.3],
  ZS: ["Soybeans", "USc/bu", 990, 0.2],
};

// Home-market currency of each index (index levels themselves are in points).
export const INDEX_CURRENCY: Record<string, string | null> = {
  SPX: "USD", NDX: "USD", DJI: "USD", RUT: "USD", VIX: null, TSX: "CAD", BVSP: "BRL", UKX: "GBP", DAX: "EUR",
  CAC: "EUR", SX5E: "EUR", SMI: "CHF", AEX: "EUR", NKY: "JPY", HSI: "HKD", SHCOMP: "CNY", AS51: "AUD",
  KOSPI: "KRW", SENSEX: "INR",
};

/** How a symbol is priced: asset kind, currency and display unit. */
export function instrument(symbol: string): { kind: string; currency: string | null; unit: string } {
  const s = symbol.toUpperCase().replace(/^\^/, "").replace(/[-/]/g, "");
  if (UNIVERSE[s]) return { kind: UNIVERSE[s][1] === "ETF" ? "etf" : "equity", currency: "USD", unit: "USD" };
  if (INDICES[s]) return s === "VIX" ? { kind: "index", currency: null, unit: "vol pts" } : { kind: "index", currency: INDEX_CURRENCY[s] ?? null, unit: "pts" };
  if (FX[s]) return { kind: "fx", currency: s.slice(3), unit: `${s.slice(3)} per ${s.slice(0, 3)}` };
  if (CRYPTO[s]) return { kind: "crypto", currency: "USD", unit: "USD" };
  if (COMMODITIES[s]) return { kind: "commodity", currency: "USD", unit: COMMODITIES[s][1].replace("USc", "US¢") };
  return { kind: "equity", currency: "USD", unit: "USD" };
}

// ---------------------------------------------------------------- seeded randomness
function hash(...parts: unknown[]): number {
  const s = parts.map(String).join("|");
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  private a: number;
  private spare: number | null = null;
  constructor(...seed: unknown[]) {
    this.a = hash(...seed) || 1;
  }
  random(): number {
    // mulberry32
    let t = (this.a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  uniform(a: number, b: number) {
    return a + (b - a) * this.random();
  }
  int(a: number, b: number) {
    return Math.floor(this.uniform(a, b + 1));
  }
  gauss(mu = 0, sigma = 1) {
    if (this.spare !== null) {
      const v = this.spare;
      this.spare = null;
      return mu + sigma * v;
    }
    let u = 0;
    let v = 0;
    while (u === 0) u = this.random();
    while (v === 0) v = this.random();
    const mag = Math.sqrt(-2 * Math.log(u));
    this.spare = mag * Math.sin(2 * Math.PI * v);
    return mu + sigma * mag * Math.cos(2 * Math.PI * v);
  }
  choice<T>(xs: T[]): T {
    return xs[Math.floor(this.random() * xs.length)];
  }
  sample<T>(xs: T[], n: number): T[] {
    const c = [...xs];
    const out: T[] = [];
    while (out.length < n && c.length) out.push(c.splice(Math.floor(this.random() * c.length), 1)[0]);
    return out;
  }
}

const clean = (s: string) => s.toUpperCase().replace(/^\^/, "").replace(/[-/]/g, "");

export function spec(symbol: string): [string, number, number] {
  const s = clean(symbol);
  if (UNIVERSE[s]) return [UNIVERSE[s][0], UNIVERSE[s][4], UNIVERSE[s][5]];
  if (INDICES[s]) return [INDICES[s][0], INDICES[s][2], INDICES[s][3]];
  if (FX[s]) return FX[s];
  if (CRYPTO[s]) return CRYPTO[s];
  if (COMMODITIES[s]) return [COMMODITIES[s][0], COMMODITIES[s][2], COMMODITIES[s][3]];
  const r = new Rng("spec", s);
  return [`${s} (demo)`, Math.round(r.uniform(8, 400) * 100) / 100, r.uniform(0.2, 0.6)];
}

const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utcDay = (t = Date.now()) => {
  const d = new Date(t);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
const minuteOfDay = (t = Date.now()) => {
  const d = new Date(t);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
};

const DAYS = 1300;
let marketShocks: number[] | null = null;
function market(): number[] {
  if (!marketShocks) {
    const r = new Rng("market-factor", DAYS);
    marketShocks = Array.from({ length: DAYS }, () => r.gauss());
  }
  return marketShocks;
}

const memo = new Map<string, any>();
function cached<T>(key: string, fn: () => T): T {
  if (!memo.has(key)) {
    if (memo.size > 3000) memo.clear();
    memo.set(key, fn());
  }
  return memo.get(key);
}

/** Daily bars for DAYS business days ending before `end`. */
function dailyPath(symbol: string, end: Date): Row[] {
  return cached(`d|${symbol}|${iso(end)}`, () => {
    const [, ref, vol] = spec(symbol);
    const r = new Rng("daily", symbol);
    const dt = 1 / 252;
    const drift = r.uniform(-0.02, 0.18);
    const s = clean(symbol);
    const rho = FX[s] ? 0.25 : CRYPTO[s] || COMMODITIES[s] ? 0.35 : s === "VIX" ? -0.7 : INDICES[s] || ["SPY", "QQQ", "DIA", "IWM"].includes(s) ? 0.92 : r.uniform(0.45, 0.75);
    const m = market();
    const rets: number[] = [];
    let regime = 1;
    for (let i = 0; i < DAYS; i++) {
      if (r.random() < 0.02) regime = r.choice([0.7, 1, 1, 1.4, 1.9]);
      let shock = rho * m[i] + Math.sqrt(1 - rho * rho) * r.gauss();
      if (r.random() < 0.01) shock *= 3.5;
      rets.push((drift - 0.5 * vol * vol) * dt + vol * regime * Math.sqrt(dt) * shock);
    }
    const cum = rets.reduce((a, b) => a + b, 0);
    let price = ref / Math.exp(cum);
    const dates: Date[] = [];
    let d = addDays(end, -1);
    while (dates.length < DAYS) {
      const wd = d.getUTCDay();
      if (wd !== 0 && wd !== 6) dates.push(d);
      d = addDays(d, -1);
    }
    dates.reverse();
    const baseVol = (UNIVERSE[s]?.[6] ?? 500) * 1e6 * 0.006;
    return dates.map((day, i) => {
      const ret = rets[i];
      const open = price * Math.exp(r.gauss(0, vol * 0.15 * Math.sqrt(dt)));
      const close = price * Math.exp(ret);
      const span = Math.abs(Math.log(close / open)) + Math.abs(r.gauss(0, vol * 0.6 * Math.sqrt(dt)));
      const high = Math.max(open, close) * Math.exp(span * r.uniform(0.2, 0.7));
      const low = Math.min(open, close) * Math.exp(-span * r.uniform(0.2, 0.7));
      const volume = Math.round(baseVol * Math.exp(r.gauss(0, 0.35)) * (1 + 8 * Math.abs(ret)));
      price = close;
      return { date: iso(day), open: r4(open), high: r4(high), low: r4(low), close: r4(close), volume };
    });
  });
}

/** 1,440 one-minute closes for a UTC day (continuous demo session). */
function intradayPath(symbol: string, day: Date): number[] {
  return cached(`i|${symbol}|${iso(day)}`, () => {
    const [, , vol] = spec(symbol);
    const prev = dailyPath(symbol, day).at(-1)!.close;
    const r = new Rng("intraday", symbol, iso(day));
    const step = vol * Math.sqrt(1 / (252 * 1440)) * 1.6;
    let p = prev * Math.exp(r.gauss(0, vol * 0.1 * Math.sqrt(1 / 252)));
    const out: number[] = [];
    for (let i = 0; i < 1440; i++) {
      p *= Math.exp(r.gauss(0, step));
      out.push(p);
    }
    return out;
  });
}

function livePrice(symbol: string, now = Date.now()): number {
  const path = intradayPath(symbol, utcDay(now));
  const m = minuteOfDay(now);
  const base = path[m];
  const next = path[Math.min(m + 1, 1439)];
  const frac = (now % 60000) / 60000;
  const [, , vol] = spec(symbol);
  const jitter = new Rng("tick", symbol, Math.floor(now / 1000)).gauss(0, vol * 0.00004);
  return (base + (next - base) * frac) * (1 + jitter);
}

export function quote(symbol: string): Row {
  symbol = symbol.toUpperCase();
  const [name] = spec(symbol);
  const now = Date.now();
  const day = utcDay(now);
  const hist = dailyPath(symbol, day);
  const prev = hist[hist.length - 1].close;
  const path = intradayPath(symbol, day).slice(0, minuteOfDay(now) + 1);
  const last = livePrice(symbol, now);
  const year = hist.slice(-252);
  const spread = Math.max(last * 0.0002, 0.01);
  const r = new Rng("q", symbol, Math.floor(now / 1000));
  const meta = UNIVERSE[symbol];
  const volume = Math.round((hist.slice(-20).reduce((a, b) => a + b.volume, 0) / 20) * (path.length / 1440));
  return {
    symbol,
    name,
    exchange: meta?.[3] ?? null,
    last: r4(last),
    bid: r4(last - spread / 2),
    ask: r4(last + spread / 2),
    bid_size: r.int(1, 30) * 100,
    ask_size: r.int(1, 30) * 100,
    open: r4(path[0]),
    high: r4(Math.max(...path, last)),
    low: r4(Math.min(...path, last)),
    prev_close: prev,
    change: r4(last - prev),
    change_percent: (last - prev) / prev,
    volume,
    year_high: Math.max(...year.map((b) => b.high)),
    year_low: Math.min(...year.map((b) => b.low)),
    market_cap: meta && meta[1] !== "ETF" ? meta[6] * 1e6 * last : null,
    ...instrument(symbol),
    timestamp: new Date(now).toISOString(),
  };
}

function resample(bars: Row[], key: (d: string) => string): Row[] {
  const out: Row[] = [];
  let cur: { k: string; b: Row } | null = null;
  for (const b of bars) {
    const k = key(b.date);
    if (!cur || cur.k !== k) {
      cur = { k, b: { ...b } };
      out.push(cur.b);
    } else {
      cur.b.high = Math.max(cur.b.high, b.high);
      cur.b.low = Math.min(cur.b.low, b.low);
      cur.b.close = b.close;
      cur.b.volume += b.volume;
    }
  }
  return out;
}

function isoWeek(d: string) {
  const t = new Date(`${d}T00:00:00Z`);
  const day = (t.getUTCDay() + 6) % 7;
  const thursday = addDays(t, 3 - day);
  const firstThu = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((thursday.getTime() - firstThu.getTime()) / 86400000 - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
  return `${thursday.getUTCFullYear()}-${week}`;
}

export function history(symbol: string, interval = "1d", start?: string | null, end?: string | null): Row[] {
  symbol = symbol.toUpperCase();
  const now = Date.now();
  const day = utcDay(now);
  const steps: Record<string, number> = { "1m": 1, "5m": 5, "15m": 15, "30m": 30, "1h": 60 };
  if (steps[interval]) {
    const step = steps[interval];
    const bars: Row[] = [];
    for (let back = 4; back >= 0; back--) {
      const d = addDays(day, -back);
      const path = intradayPath(symbol, d);
      const limit = back === 0 ? minuteOfDay(now) + 1 : 1440;
      for (let i = 0; i < limit; i += step) {
        const chunk = path.slice(i, Math.min(i + step, limit));
        if (!chunk.length) continue;
        const prev = i > 0 ? path[i - 1] : chunk[0];
        bars.push({
          date: new Date(d.getTime() + i * 60000).toISOString(),
          open: r4(prev),
          high: r4(Math.max(...chunk, prev)),
          low: r4(Math.min(...chunk, prev)),
          close: r4(chunk[chunk.length - 1]),
          volume: Math.round(Math.abs(new Rng("v", symbol, iso(d), i).gauss(1, 0.4)) * 20000 * step),
        });
      }
    }
    return bars;
  }
  let bars = [...dailyPath(symbol, day)];
  const q = quote(symbol);
  bars.push({ date: iso(day), open: q.open, high: q.high, low: q.low, close: q.last, volume: q.volume });
  if (start) bars = bars.filter((b) => b.date >= start);
  if (end) bars = bars.filter((b) => b.date <= end);
  if (["1W", "1w", "1wk"].includes(interval)) return resample(bars, isoWeek);
  if (["1M", "1mo"].includes(interval)) return resample(bars, (d) => d.slice(0, 7));
  return bars;
}

export function profile(symbol: string): Row {
  symbol = symbol.toUpperCase();
  const meta = UNIVERSE[symbol];
  const [name] = spec(symbol);
  const r = new Rng("profile", symbol);
  const sector = meta?.[1] ?? "Unknown";
  const industry = meta?.[2] ?? "Unknown";
  return {
    symbol,
    name,
    sector,
    industry,
    exchange: meta?.[3] ?? null,
    employees: sector !== "ETF" ? r.int(2, 300) * 1000 : null,
    hq_country: "United States",
    market_cap: quote(symbol).market_cap,
    shares_outstanding: meta ? meta[6] * 1e6 : null,
    beta: Math.round(r.uniform(0.5, 1.8) * 100) / 100,
    pe_ratio: sector !== "ETF" ? Math.round(r.uniform(9, 60) * 10) / 10 : null,
    dividend_yield: Math.round(r.uniform(0, 0.04) * 1e4) / 1e4,
    description: `[DEMO DATA] ${name} is shown with synthetic data generated in your browser by the terminal's demo engine. It is classified under ${sector} / ${industry}. Run the terminal server with internet access to see real company data from OpenBB providers.`,
  };
}

export function fundamentals(symbol: string, statement = "income", period = "annual", limit = 5): Row[] {
  symbol = symbol.toUpperCase();
  const meta = UNIVERSE[symbol];
  const r = new Rng("fund", symbol, statement, period);
  const shares = (meta?.[6] ?? 500) * 1e6;
  const price = spec(symbol)[1];
  const g = new Rng("fund", symbol);
  const revenue = price * shares * g.uniform(0.08, 0.6) * (period === "quarter" ? 0.25 : 1);
  const margin = g.uniform(0.08, 0.35);
  const growth = g.uniform(-0.02, 0.15);
  const gm = g.uniform(0.35, 0.7);
  const today = utcDay();
  const rows: Row[] = [];
  for (let i = 0; i < limit; i++) {
    let end: Date;
    if (period === "quarter") {
      const qStart = new Date(Date.UTC(today.getUTCFullYear(), Math.floor(today.getUTCMonth() / 3) * 3, 1));
      end = addDays(qStart, -1 - 91 * i);
    } else end = new Date(Date.UTC(today.getUTCFullYear() - 1 - i, 11, 31));
    const rev = (revenue / (1 + growth / (period === "quarter" ? 4 : 1)) ** i) * r.uniform(0.97, 1.03);
    const gross = rev * gm * r.uniform(0.98, 1.02);
    const op = rev * margin * r.uniform(0.9, 1.1);
    const net = op * r.uniform(0.72, 0.85);
    const R = Math.round;
    if (statement === "income") {
      rows.push({
        period_ending: iso(end),
        fiscal_period: period === "annual" ? "FY" : `Q${Math.floor(end.getUTCMonth() / 3) + 1}`,
        revenue: R(rev),
        cost_of_revenue: R(rev - gross),
        gross_profit: R(gross),
        operating_expenses: R(gross - op),
        operating_income: R(op),
        interest_expense: R(rev * 0.01),
        pretax_income: R(net / 0.82),
        income_tax: R(net / 0.82 - net),
        net_income: R(net),
        eps_diluted: Math.round((net / shares) * 100) / 100,
        ebitda: R(op * 1.18),
      });
    } else if (statement === "balance") {
      const assets = rev * r.uniform(1, 2.2);
      const liab = assets * r.uniform(0.35, 0.7);
      rows.push({
        period_ending: iso(end),
        cash_and_equivalents: R(assets * 0.12),
        short_term_investments: R(assets * 0.06),
        accounts_receivable: R(assets * 0.09),
        inventory: R(assets * 0.05),
        total_current_assets: R(assets * 0.36),
        property_plant_equipment: R(assets * 0.28),
        goodwill_and_intangibles: R(assets * 0.18),
        total_assets: R(assets),
        total_current_liabilities: R(liab * 0.4),
        long_term_debt: R(liab * 0.45),
        total_liabilities: R(liab),
        total_equity: R(assets - liab),
      });
    } else {
      const ocf = net * r.uniform(1.05, 1.4);
      const capex = -rev * r.uniform(0.03, 0.12);
      rows.push({
        period_ending: iso(end),
        net_income: R(net),
        depreciation_amortization: R(op * 0.18),
        stock_based_compensation: R(rev * 0.02),
        operating_cash_flow: R(ocf),
        capital_expenditure: R(capex),
        free_cash_flow: R(ocf + capex),
        acquisitions: R(-rev * r.uniform(0, 0.03)),
        investing_cash_flow: R(capex * 1.3),
        dividends_paid: R(-net * r.uniform(0, 0.4)),
        share_repurchases: R(-net * r.uniform(0, 0.5)),
        financing_cash_flow: R(-net * r.uniform(0.3, 0.9)),
      });
    }
  }
  return rows;
}

const HEADLINES = [
  "{name} shares {move} as investors weigh {topic}",
  "Analysts {verb} {name} price target ahead of {event}",
  "{name} announces {corp} — [demo headline]",
  "Options traders pile into {sym} {side} as volatility {volmove}",
  "{sector} stocks {move} led by {name}",
  "{name} management to present at upcoming {conf} conference",
  "Report: {name} explores {corp}",
  "{sym} sees unusual volume; {name} {move}",
];

export function news(symbols: string[] | null, limit = 30): Row[] {
  const pool = symbols?.length ? symbols.map((s) => s.toUpperCase()) : Object.keys(UNIVERSE);
  const now = Math.floor(Date.now() / 60000) * 60000;
  const out: Row[] = [];
  for (let i = 0; i < limit; i++) {
    const slot = new Date(now - 17 * 60000 * i);
    const r = new Rng("news", pool.join(","), slot.toISOString());
    const sym = r.choice(pool);
    const meta = UNIVERSE[sym];
    const name = spec(sym)[0];
    const chg = i < 5 ? quote(sym).change_percent : r.uniform(-0.03, 0.03);
    const vars: Record<string, string> = {
      name,
      sym,
      move: chg >= 0 ? "rise" : "slip",
      topic: r.choice(["rate outlook", "earnings guidance", "AI spending", "tariff headlines", "consumer demand"]),
      verb: r.choice(["raise", "trim", "reiterate"]),
      event: r.choice(["earnings", "investor day", "product launch"]),
      corp: r.choice(["share buyback", "strategic review", "new product line", "dividend increase", "acquisition"]),
      side: r.choice(["calls", "puts"]),
      volmove: r.choice(["climbs", "eases"]),
      sector: meta?.[1] ?? "Market",
      conf: r.choice(["technology", "healthcare", "financials", "industrials"]),
    };
    const title = r.choice(HEADLINES).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
    out.push({ date: slot.toISOString(), title, symbols: sym, source: "DEMO WIRE", url: null, excerpt: "Synthetic headline generated by the demo engine. Not real news." });
  }
  return out;
}

function normCdf(x: number) {
  // Abramowitz-Stegun approximation of the error function
  const t = 1 / (1 + 0.3275911 * Math.abs(x / Math.SQRT2));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return 0.5 * (1 + (x >= 0 ? y : -y));
}

function bs(s: number, k: number, t: number, r: number, iv: number, kind: string) {
  const d1 = (Math.log(s / k) + (r + (iv * iv) / 2) * t) / (iv * Math.sqrt(t));
  const d2 = d1 - iv * Math.sqrt(t);
  const pdf = Math.exp((-d1 * d1) / 2) / Math.sqrt(2 * Math.PI);
  const disc = Math.exp(-r * t);
  if (kind === "call") {
    return {
      price: s * normCdf(d1) - k * disc * normCdf(d2),
      delta: normCdf(d1),
      theta: ((-s * pdf * iv) / (2 * Math.sqrt(t)) - r * k * disc * normCdf(d2)) / 365,
      gamma: pdf / (s * iv * Math.sqrt(t)),
      vega: (s * pdf * Math.sqrt(t)) / 100,
    };
  }
  return {
    price: k * disc * normCdf(-d2) - s * normCdf(-d1),
    delta: normCdf(d1) - 1,
    theta: ((-s * pdf * iv) / (2 * Math.sqrt(t)) + r * k * disc * normCdf(-d2)) / 365,
    gamma: pdf / (s * iv * Math.sqrt(t)),
    vega: (s * pdf * Math.sqrt(t)) / 100,
  };
}

export function optionsChain(symbol: string): Row[] {
  symbol = symbol.toUpperCase();
  const s = quote(symbol).last as number;
  const [, , vol] = spec(symbol);
  const today = utcDay();
  const exps: Date[] = [];
  let d = today;
  while (exps.length < 4) {
    d = addDays(d, 1);
    if (d.getUTCDay() === 5) exps.push(d);
  }
  for (const months of [1, 2, 3, 6, 9, 12]) {
    const m = today.getUTCMonth() + months;
    let third = new Date(Date.UTC(today.getUTCFullYear() + Math.floor(m / 12), m % 12, 15));
    while (third.getUTCDay() !== 5) third = addDays(third, 1);
    if (!exps.some((e) => iso(e) === iso(third))) exps.push(third);
  }
  exps.sort((a, b) => a.getTime() - b.getTime());
  const inc = s < 50 ? 1 : s < 150 ? 2.5 : s < 500 ? 5 : s < 1500 ? 10 : 50;
  const atm = Math.round(s / inc) * inc;
  const strikes = Array.from({ length: 31 }, (_, i) => atm + inc * (i - 15)).filter((k) => k > 0);
  const rows: Row[] = [];
  for (const exp of exps) {
    const days = Math.round((exp.getTime() - today.getTime()) / 86400000);
    const t = Math.max(days, 0.5) / 365;
    for (const k of strikes) {
      const m = Math.log(k / s);
      const iv = vol * (1 + (0.9 * m * m) / Math.sqrt(Math.max(t, 0.05)) - 0.25 * m) * (1 + 0.1 / (1 + 10 * t));
      for (const kind of ["call", "put"]) {
        const g = bs(s, k, t, 0.043, iv, kind);
        const r = new Rng("opt", symbol, iso(exp), k, kind, iso(today));
        const spread = Math.max(0.01, g.price * 0.03);
        const oi = Math.round(Math.abs(r.gauss()) * 4000 * Math.exp(-Math.abs(m) * 6));
        const c2 = (v: number) => Math.round(v * 100) / 100;
        rows.push({
          contract_symbol: `${symbol}${iso(exp).slice(2).replace(/-/g, "")}${kind[0].toUpperCase()}${String(Math.round(k * 1000)).padStart(8, "0")}`,
          expiration: iso(exp),
          dte: days,
          strike: k,
          option_type: kind,
          bid: c2(Math.max(g.price - spread / 2, 0)),
          ask: c2(g.price + spread / 2),
          last_trade_price: c2(g.price),
          mark: c2(g.price),
          volume: Math.round(oi * r.uniform(0.02, 0.4)),
          open_interest: oi,
          implied_volatility: Math.round(iv * 1e4) / 1e4,
          delta: r4(g.delta),
          gamma: Math.round(g.gamma * 1e5) / 1e5,
          theta: r4(g.theta),
          vega: r4(g.vega),
          underlying_price: c2(s),
        });
      }
    }
  }
  return rows;
}

const MATURITIES: [string, number][] = [
  ["month_1", 1 / 12], ["month_3", 0.25], ["month_6", 0.5], ["year_1", 1], ["year_2", 2], ["year_3", 3],
  ["year_5", 5], ["year_7", 7], ["year_10", 10], ["year_20", 20], ["year_30", 30],
];

export function yieldCurve(date?: string | null): Row[] {
  const day = date ? new Date(`${date}T00:00:00Z`) : utcDay();
  const r = new Rng("yc", iso(day));
  const b0 = 4.25 + r.gauss(0, 0.05);
  const b1 = 0.2 + r.gauss(0, 0.05);
  const b2 = -0.9 + r.gauss(0, 0.05);
  const tau = 2;
  return MATURITIES.map(([label, t]) => {
    const f = (1 - Math.exp(-t / tau)) / (t / tau);
    const rate = b0 + b1 * f + b2 * (f - Math.exp(-t / tau));
    return { date: iso(day), maturity: label, years: t, rate: Math.round((rate / 100) * 1e5) / 1e5 };
  });
}

const ECO: [string, string, string, number, number, string][] = [
  ["US", "Nonfarm Payrolls", "K", 180, 40, "High"], ["US", "CPI YoY", "%", 2.7, 0.2, "High"],
  ["US", "Core PCE MoM", "%", 0.2, 0.1, "High"], ["US", "Initial Jobless Claims", "K", 220, 12, "Medium"],
  ["US", "ISM Manufacturing PMI", "", 48.5, 1.2, "High"], ["US", "Retail Sales MoM", "%", 0.3, 0.3, "Medium"],
  ["US", "FOMC Rate Decision", "%", 4.5, 0, "High"], ["EU", "ECB Deposit Rate", "%", 3.25, 0, "High"],
  ["EU", "HICP Flash YoY", "%", 2.2, 0.2, "High"], ["DE", "Ifo Business Climate", "", 86, 1, "Medium"],
  ["GB", "CPI YoY", "%", 2.3, 0.2, "High"], ["JP", "BoJ Policy Rate", "%", 0.25, 0, "High"],
  ["CN", "Caixin Manufacturing PMI", "", 50.3, 0.6, "Medium"], ["CA", "Employment Change", "K", 25, 15, "Medium"],
  ["AU", "RBA Cash Rate", "%", 4.35, 0, "High"],
];

export function economicCalendar(): Row[] {
  const today = utcDay();
  const start = addDays(today, -3);
  const out: Row[] = [];
  const r2 = (v: number) => Math.round(v * 100) / 100;
  for (let i = 0; i < 14; i++) {
    const d = addDays(start, i);
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;
    const r = new Rng("eco", iso(d));
    for (const [country, event, unit, base, noise, importance] of r.sample(ECO, 3)) {
      const consensus = r2(base + r.gauss(0, noise));
      const previous = r2(base + r.gauss(0, noise));
      const actual = d <= today ? r2(consensus + r.gauss(0, noise * 0.8)) : null;
      const hour = country === "US" ? r.choice([8, 10, 14]) : r.choice([1, 2, 7, 9]);
      out.push({ date: new Date(d.getTime() + (hour * 60 + 30) * 60000).toISOString(), country, event, importance, unit, consensus, previous, actual });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

export function earningsCalendar(): Row[] {
  const start = utcDay();
  const out: Row[] = [];
  const week = Math.floor(start.getTime() / (7 * 86400000));
  for (const [sym, meta] of Object.entries(UNIVERSE)) {
    if (meta[1] === "ETF") continue;
    const r = new Rng("earn", sym, week);
    const offset = r.int(0, 60);
    if (offset >= 14) continue;
    let d = addDays(start, offset);
    if (d.getUTCDay() === 6) d = addDays(d, 2);
    if (d.getUTCDay() === 0) d = addDays(d, 1);
    const eps = fundamentals(sym, "income", "quarter", 1)[0].eps_diluted;
    out.push({ report_date: iso(d), symbol: sym, name: meta[0], eps_consensus: Math.round(eps * r.uniform(0.95, 1.1) * 100) / 100, eps_previous: eps, time: r.choice(["BMO", "AMC"]) });
  }
  return out.sort((a, b) => a.report_date.localeCompare(b.report_date));
}

export function indexSnapshots(): Row[] {
  return Object.entries(INDICES).map(([sym, [name, region]]) => {
    const q = quote(sym);
    return { symbol: sym, name, region, ...instrument(sym), price: q.last, change: q.change, change_percent: q.change_percent, high: q.high, low: q.low, prev_close: q.prev_close };
  });
}

function snap(table: Record<string, any[]>, kind: string): Row[] {
  return Object.entries(table).map(([sym, s]) => {
    const q = quote(sym);
    void kind;
    return { symbol: sym, name: s[0], ...instrument(sym), price: q.last, change: q.change, change_percent: q.change_percent, high: q.high, low: q.low };
  });
}
export const fxSnapshots = () => snap(FX, "fx");
export const cryptoSnapshots = () => snap(CRYPTO, "crypto");
export const commoditySnapshots = () => snap(COMMODITIES, "commodity");

export function movers() {
  const rows = Object.entries(UNIVERSE)
    .filter(([, m]) => m[1] !== "ETF")
    .map(([sym, m]) => {
      const q = quote(sym);
      return { symbol: sym, name: m[0], price: q.last, change: q.change, change_percent: q.change_percent, volume: q.volume };
    });
  const byChg = [...rows].sort((a, b) => b.change_percent - a.change_percent);
  return {
    gainers: byChg.slice(0, 10),
    losers: byChg.slice(-10).reverse(),
    active: [...rows].sort((a, b) => b.volume * b.price - a.volume * a.price).slice(0, 10),
  };
}

export function sectors(): Row[] {
  const agg: Record<string, number[]> = {};
  for (const [sym, m] of Object.entries(UNIVERSE)) if (m[1] !== "ETF") (agg[m[1]] ??= []).push(quote(sym).change_percent);
  return Object.entries(agg)
    .map(([sector, v]) => ({ sector, change_percent: v.reduce((a, b) => a + b, 0) / v.length, members: v.length }))
    .sort((a, b) => b.change_percent - a.change_percent);
}

export function search(query: string): Row[] {
  const q = query.toUpperCase();
  const out: Row[] = [];
  const tables: [Record<string, any[]>, string][] = [[UNIVERSE, "equity"], [INDICES, "index"], [FX, "fx"], [CRYPTO, "crypto"], [COMMODITIES, "commodity"]];
  for (const [table, kind] of tables)
    for (const [sym, s] of Object.entries(table)) if (sym.includes(q) || String(s[0]).toUpperCase().includes(q)) out.push({ symbol: sym, name: s[0], kind });
  out.sort((a, b) => Number(!a.symbol.startsWith(q)) - Number(!b.symbol.startsWith(q)) || a.symbol.length - b.symbol.length);
  return out.slice(0, 20);
}

export function filings(symbol: string, limit = 25): Row[] {
  const r = new Rng("filings", symbol.toUpperCase());
  const forms = ["10-Q", "8-K", "4", "4", "8-K", "10-Q", "SC 13G/A", "4", "10-K", "DEF 14A", "8-K", "4"];
  let d = utcDay();
  return Array.from({ length: limit }, (_, i) => {
    d = addDays(d, -r.int(2, 20));
    const form = forms[i % forms.length];
    return { filing_date: iso(d), report_type: form, description: `[DEMO] ${form} filing`, url: null };
  });
}

export function insiderTrading(symbol: string, limit = 20): Row[] {
  const r = new Rng("insider", symbol.toUpperCase());
  const roles = ["Chief Executive Officer", "Chief Financial Officer", "Director", "EVP", "General Counsel"];
  const names = ["A. Rivera", "J. Chen", "M. Okafor", "S. Patel", "L. Novak", "R. Haddad"];
  const price = quote(symbol).last;
  let d = utcDay();
  return Array.from({ length: limit }, () => {
    d = addDays(d, -r.int(1, 25));
    const shares = r.int(1, 80) * 500;
    const sale = r.random() < 0.7;
    const px = price * r.uniform(0.85, 1.05);
    return {
      transaction_date: iso(d),
      owner_name: `${r.choice(names)} (demo)`,
      owner_title: r.choice(roles),
      transaction_type: sale ? "Sale" : "Purchase",
      securities_transacted: shares,
      transaction_price: Math.round(px * 100) / 100,
      value: Math.round(shares * px * 100) / 100,
    };
  });
}
