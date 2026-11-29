// In-browser stand-in for the terminal server, used by the standalone (no-server) build.
// It answers the same /terminal/* routes and stream messages from the demo engine, and
// keeps watchlists, layouts, notes, paper trades and alerts in this browser's storage.
import "./standalone.css";
import * as demo from "./demo";
import { computeInsights, correlationMatrix } from "./analytics";

type Row = Record<string, any>;

// ---------------------------------------------------------------- storage
const KEY = "odp-standalone-db-v1";
interface Db {
  watchlists: { id: string; name: string; symbols: string[] }[];
  layouts: { id: string; name: string; data: unknown; updated: number }[];
  notes: { id: string; symbol: string | null; body: string; created: number }[];
  account: { id: string; name: string; cash: number; initial_cash: number; realized_pnl: number };
  positions: Record<string, { quantity: number; avg_cost: number }>;
  orders: Row[];
  alerts: Row[];
  equity: { ts: number; equity: number }[];
}

const fresh = (): Db => ({
  watchlists: [
    { id: "core", name: "Core", symbols: ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "JPM", "XOM", "SPY", "QQQ"] },
    { id: "macro", name: "Macro", symbols: ["SPY", "QQQ", "IWM", "TLT", "GLD", "XLE", "XLF", "XLK"] },
  ],
  layouts: [],
  notes: [],
  account: { id: "paper", name: "Paper Account (this browser)", cash: 1_000_000, initial_cash: 1_000_000, realized_pnl: 0 },
  positions: {},
  orders: [],
  alerts: [],
  equity: [],
});

let db: Db = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) } as Db;
  } catch {
    /* storage unavailable: keep everything in memory */
  }
  return fresh();
})();
let saveTimer: ReturnType<typeof setTimeout> | undefined;
const save = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      /* ignore */
    }
  }, 200);
};
const id = () => Math.random().toString(36).slice(2, 14);
const now = () => Date.now() / 1000;
const cleanSyms = (xs: string[]) => [...new Set(xs.map((s) => s.trim().toUpperCase()).filter(Boolean))];

// ---------------------------------------------------------------- events (stream)
type Listener = (msg: Row) => void;
const listeners = new Set<Listener>();
const emit = (msg: Row) => listeners.forEach((l) => l(msg));

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// ---------------------------------------------------------------- paper trading
interface Q {
  last: number;
  bid?: number;
  ask?: number;
  change_percent?: number;
}
const quoteOf = (s: string): Q => demo.quote(s) as Q;

function fillPrice(o: Row, q: Q): number | null {
  const ask = q.ask || q.last;
  const bid = q.bid || q.last;
  const touch = o.side === "buy" ? ask : bid;
  const slip = touch * 0.0001;
  const mkt = o.side === "buy" ? touch + slip : touch - slip;
  const limitFill = () => {
    if (o.side === "buy" && ask <= o.limit_price) return Math.min(o.limit_price, ask);
    if (o.side === "sell" && bid >= o.limit_price) return Math.max(o.limit_price, bid);
    return null;
  };
  if (o.order_type === "market") return mkt;
  if (o.order_type === "limit") return limitFill();
  const triggered = o.side === "buy" ? q.last >= o.stop_price : q.last <= o.stop_price;
  if (!triggered) return null;
  return o.order_type === "stop" ? mkt : limitFill();
}

function tryFill(o: Row, q: Q): boolean {
  if (o.status !== "open") return false;
  const raw = fillPrice(o, q);
  if (raw === null) return false;
  const px = Math.round(raw * 1e4) / 1e4;
  const signed = o.side === "buy" ? o.quantity : -o.quantity;
  const cost = signed * px;
  if (o.side === "buy" && cost > db.account.cash) {
    o.status = "rejected";
    o.reason = "insufficient buying power";
    return true;
  }
  const pos = db.positions[o.symbol] ?? { quantity: 0, avg_cost: 0 };
  const oldQ = pos.quantity;
  const newQ = oldQ + signed;
  let realized = 0;
  let avg: number;
  if (oldQ === 0 || oldQ > 0 === signed > 0) avg = newQ ? (oldQ * pos.avg_cost + signed * px) / newQ : 0;
  else {
    realized = Math.min(Math.abs(oldQ), Math.abs(signed)) * (px - pos.avg_cost) * (oldQ > 0 ? 1 : -1);
    avg = Math.abs(signed) > Math.abs(oldQ) ? px : newQ === 0 ? 0 : pos.avg_cost;
  }
  if (newQ === 0) delete db.positions[o.symbol];
  else db.positions[o.symbol] = { quantity: newQ, avg_cost: avg };
  db.account.cash -= cost;
  db.account.realized_pnl += realized;
  Object.assign(o, { status: "filled", filled_price: px, filled_at: now(), data_source: "demo" });
  return true;
}

/** Why the USD paper account can't trade this instrument, or null if it can. */
function untradableReason(symbol: string): string | null {
  const { kind, currency } = demo.instrument(symbol);
  if (kind === "index") return `${symbol} is an index and can't be traded directly. Trade an ETF that tracks it instead (for example SPY for the S&P 500).`;
  if (kind === "commodity") return `${symbol} is a reference commodity price; futures contracts aren't modelled. Trade a commodity ETF instead (for example GLD for gold).`;
  if (currency && currency !== "USD") return `The paper account is in USD and ${symbol} is priced in ${currency}. Only USD-priced instruments can be traded.`;
  return null;
}

function submitOrder(b: Row): Row {
  const symbol = String(b.symbol ?? "").trim().toUpperCase();
  const side = String(b.side ?? "").toLowerCase();
  const type = String(b.order_type ?? "market").toLowerCase();
  const tif = String(b.tif ?? "day").toLowerCase();
  const qty = Number(b.quantity);
  if (!symbol) throw new HttpError(400, "symbol is required");
  if (side !== "buy" && side !== "sell") throw new HttpError(400, "side must be buy or sell");
  if (!["market", "limit", "stop", "stop_limit"].includes(type)) throw new HttpError(400, "order_type must be market, limit, stop or stop_limit");
  if (!(qty > 0)) throw new HttpError(400, "quantity must be positive");
  const why = untradableReason(symbol);
  if (why) throw new HttpError(400, why);
  if ((type === "limit" || type === "stop_limit") && !(b.limit_price > 0)) throw new HttpError(400, "limit price required");
  if ((type === "stop" || type === "stop_limit") && !(b.stop_price > 0)) throw new HttpError(400, "stop price required");
  const o: Row = {
    id: id(), account_id: "paper", symbol, side, quantity: qty, order_type: type,
    limit_price: b.limit_price ?? null, stop_price: b.stop_price ?? null, tif: tif === "gtc" ? "gtc" : "day",
    status: "open", filled_price: null, filled_at: null, reason: null, created: now(), data_source: null,
  };
  db.orders.unshift(o);
  tryFill(o, quoteOf(symbol));
  save();
  emit({ type: "order", data: o });
  return o;
}

function portfolio(): Row {
  const positions = Object.entries(db.positions).map(([symbol, p]) => {
    const q = quoteOf(symbol);
    const last = q.last;
    const mv = p.quantity * last;
    const prev = q.change_percent !== undefined ? last / (1 + q.change_percent) : last;
    return {
      symbol, quantity: p.quantity, avg_cost: p.avg_cost, last, market_value: mv,
      unrealized_pnl: (last - p.avg_cost) * p.quantity,
      unrealized_pct: p.avg_cost ? (last / p.avg_cost - 1) * (p.quantity > 0 ? 1 : -1) : null,
      day_pnl: (last - prev) * p.quantity, priced: true, source: "demo", weight: null as number | null,
    };
  });
  const mv = positions.reduce((a, r) => a + r.market_value, 0);
  const equity = db.account.cash + mv;
  positions.forEach((r) => (r.weight = equity ? r.market_value / equity : null));
  return {
    account: db.account, positions, cash: db.account.cash, market_value: mv, equity,
    unrealized_pnl: positions.reduce((a, r) => a + r.unrealized_pnl, 0),
    realized_pnl: db.account.realized_pnl,
    day_pnl: positions.reduce((a, r) => a + r.day_pnl, 0),
    total_return: equity / db.account.initial_cash - 1,
    gross_exposure: positions.reduce((a, r) => a + Math.abs(r.market_value), 0),
    source: "demo",
  };
}

// ---------------------------------------------------------------- routes
const wrap = (data: unknown, extra: Row = {}) => ({ source: "demo", provider: "demo", data, ...extra });
const status = () => ({
  mode: "demo", requested_mode: "demo", openbb: false,
  openbb_error: "This standalone build runs in your browser without the OpenBB server.",
  last_probe: null, last_probe_error: null, ai_available: false,
  ai_reason: "The AI analyst needs the terminal server with an Anthropic API key. This standalone build has no server.",
  ai_model: null, server_time: now(), uptime: 0, clients: 1, standalone: true,
});
const NEEDS_SERVER = "Needs the terminal server: this standalone build runs entirely in your browser with demo data.";

function route(method: string, path: string, q: URLSearchParams, body: Row): unknown {
  const sym = (q.get("symbol") ?? "").toUpperCase();
  const seg = path.split("/").filter(Boolean); // e.g. ["watchlists", "<id>"]
  const key = `${method} ${seg[0] ?? ""}${seg[1] && !["economic", "earnings", "history", "reset", "commands", "run"].includes(seg[1]) ? "/:id" : seg[1] ? `/${seg[1]}` : ""}`;
  switch (key) {
    case "GET session": return { auth_required: false, authenticated: true };
    case "POST login": return { authenticated: true };
    case "GET status": return status();
    case "POST mode": return status();
    case "GET quote": return wrap((q.get("symbols") ?? "").split(",").filter((s) => s.trim()).map((s) => demo.quote(s.trim())));
    case "GET history": return wrap(demo.history(sym, q.get("interval") ?? "1d", q.get("start"), q.get("end")), { symbol: sym, interval: q.get("interval") ?? "1d" });
    case "GET profile": return wrap(demo.profile(sym));
    case "GET fundamentals": {
      const st = q.get("statement") ?? "income";
      if (!["income", "balance", "cash"].includes(st)) throw new HttpError(400, "statement must be income, balance or cash");
      return wrap(demo.fundamentals(sym, st, q.get("period") ?? "annual", Number(q.get("limit") ?? 5)), { statement: st });
    }
    case "GET news": {
      const s = q.get("symbols");
      return wrap(demo.news(s ? s.split(",") : null, Number(q.get("limit") ?? 30)));
    }
    case "GET options": return wrap(demo.optionsChain(sym), { symbol: sym });
    case "GET yield_curve": return wrap(demo.yieldCurve(q.get("date")));
    case "GET calendar/economic": return wrap(demo.economicCalendar());
    case "GET calendar/earnings": return wrap(demo.earningsCalendar());
    case "GET world": return wrap(demo.indexSnapshots());
    case "GET fx": return wrap(demo.fxSnapshots());
    case "GET crypto": return wrap(demo.cryptoSnapshots());
    case "GET commodities": return wrap(demo.commoditySnapshots());
    case "GET movers": return wrap(demo.movers());
    case "GET sectors": return wrap(demo.sectors());
    case "GET search": return { source: "directory", provider: "builtin", data: demo.search(q.get("q") ?? "") };
    case "GET filings": return wrap(demo.filings(sym));
    case "GET insider": return wrap(demo.insiderTrading(sym));
    case "GET insights": return wrap(computeInsights(sym, demo.history(sym) as any));
    case "GET correlation": {
      const syms = (q.get("symbols") ?? "").split(",").map((s) => s.trim().toUpperCase()).filter(Boolean).slice(0, 20);
      const byDate = new Map<string, Record<string, number>>();
      for (const s of syms) for (const b of demo.history(s).slice(-253)) (byDate.get(b.date) ?? byDate.set(b.date, {}).get(b.date)!)[s] = b.close;
      const dates = [...byDate.keys()].sort().filter((d) => syms.every((s) => byDate.get(d)![s] !== undefined));
      return wrap(correlationMatrix(Object.fromEntries(syms.map((s) => [s, dates.map((d) => byDate.get(d)![s])]))));
    }
    case "GET obb/commands":
    case "POST obb/run":
    case "GET credentials":
    case "POST credentials":
    case "POST analyst":
      throw new HttpError(503, NEEDS_SERVER);
    case "GET watchlists": return db.watchlists;
    case "POST watchlists": {
      const w = { id: id(), name: String(body.name ?? "List"), symbols: cleanSyms(body.symbols ?? []) };
      db.watchlists.push(w);
      save();
      return w;
    }
    case "PATCH watchlists/:id": {
      const w = db.watchlists.find((x) => x.id === seg[1]);
      if (!w) throw new HttpError(404, "watchlist not found");
      if (body.name !== undefined) w.name = body.name;
      if (body.symbols !== undefined) w.symbols = cleanSyms(body.symbols);
      save();
      return w;
    }
    case "DELETE watchlists/:id":
      db.watchlists = db.watchlists.filter((x) => x.id !== seg[1]);
      save();
      return { deleted: seg[1] };
    case "GET layouts": return db.layouts.map(({ id, name, updated }) => ({ id, name, updated })).sort((a, b) => b.updated - a.updated);
    case "GET layouts/:id": {
      const l = db.layouts.find((x) => x.id === seg[1]);
      if (!l) throw new HttpError(404, "layout not found");
      return l;
    }
    case "POST layouts": {
      const lid = body.id ?? id();
      db.layouts = db.layouts.filter((x) => x.id !== lid);
      db.layouts.push({ id: lid, name: body.name, data: body.data, updated: now() });
      save();
      return { id: lid, name: body.name, updated: now() };
    }
    case "DELETE layouts/:id":
      db.layouts = db.layouts.filter((x) => x.id !== seg[1]);
      save();
      return { deleted: seg[1] };
    case "GET notes": return db.notes.filter((n) => !q.get("symbol") || n.symbol === q.get("symbol")!.toUpperCase());
    case "POST notes": {
      if (!String(body.body ?? "").trim()) throw new HttpError(400, "note is empty");
      const n = { id: id(), symbol: body.symbol ? String(body.symbol).toUpperCase() : null, body: body.body, created: now() };
      db.notes.unshift(n);
      save();
      return n;
    }
    case "DELETE notes/:id":
      db.notes = db.notes.filter((x) => x.id !== seg[1]);
      save();
      return { deleted: seg[1] };
    case "GET portfolio": return portfolio();
    case "GET portfolio/history": return db.equity;
    case "POST portfolio/reset": {
      const cash = Number(body.cash ?? 1_000_000);
      if (!(cash > 0)) throw new HttpError(400, "cash must be positive");
      db.positions = {};
      db.orders = [];
      db.equity = [];
      db.account = { ...db.account, cash, initial_cash: cash, realized_pnl: 0 };
      save();
      return portfolio();
    }
    case "GET orders": return db.orders.filter((o) => !q.get("status") || o.status === q.get("status"));
    case "POST orders": return submitOrder(body);
    case "DELETE orders/:id": {
      const o = db.orders.find((x) => x.id === seg[1]);
      if (!o) throw new HttpError(400, "order not found");
      if (o.status !== "open") throw new HttpError(400, `order is ${o.status}`);
      Object.assign(o, { status: "cancelled", reason: "user cancelled" });
      save();
      emit({ type: "order", data: o });
      return o;
    }
    case "GET alerts": return db.alerts;
    case "POST alerts": {
      const cond = String(body.condition ?? "").toLowerCase();
      if (!["above", "below", "change_above", "change_below"].includes(cond)) throw new HttpError(400, "condition must be above, below, change_above or change_below");
      if (!String(body.symbol ?? "").trim()) throw new HttpError(400, "symbol is required");
      const a = { id: id(), symbol: String(body.symbol).trim().toUpperCase(), condition: cond, value: Number(body.value), note: body.note ?? null, status: "active", created: now(), triggered_at: null, triggered_price: null };
      db.alerts.unshift(a);
      save();
      return a;
    }
    case "DELETE alerts/:id":
      db.alerts = db.alerts.filter((x) => x.id !== seg[1]);
      save();
      return { deleted: seg[1] };
  }
  throw new HttpError(404, `No route for ${method} /terminal/${path}`);
}

// ---------------------------------------------------------------- background tick
const subscribers = new Map<FakeSocket, Set<string>>();

function tick() {
  const watched = new Set<string>();
  subscribers.forEach((s) => s.forEach((x) => watched.add(x)));
  db.orders.filter((o) => o.status === "open").forEach((o) => watched.add(o.symbol));
  db.alerts.filter((a) => a.status === "active").forEach((a) => watched.add(a.symbol));
  const quotes = new Map<string, Row>();
  watched.forEach((s) => quotes.set(s, demo.quote(s)));
  subscribers.forEach((subs, ws) => {
    const rows = [...subs].map((s) => quotes.get(s)).filter(Boolean);
    if (rows.length) ws.deliver({ type: "quotes", source: "demo", data: rows });
  });
  let changed = false;
  for (const o of db.orders) {
    if (o.status === "open" && quotes.has(o.symbol) && tryFill(o, quotes.get(o.symbol) as Q)) {
      changed = true;
      emit({ type: "order", data: o });
    }
  }
  for (const a of db.alerts) {
    const qq = quotes.get(a.symbol);
    if (a.status !== "active" || !qq) continue;
    const pct = (qq.change_percent ?? 0) * 100;
    const hit =
      (a.condition === "above" && qq.last >= a.value) || (a.condition === "below" && qq.last <= a.value) ||
      (a.condition === "change_above" && pct >= a.value) || (a.condition === "change_below" && pct <= a.value);
    if (hit) {
      Object.assign(a, { status: "triggered", triggered_at: now(), triggered_price: qq.last });
      changed = true;
      emit({ type: "alert", data: a });
    }
  }
  if (Object.keys(db.positions).length && (!db.equity.length || now() - db.equity[db.equity.length - 1].ts >= 60)) {
    db.equity.push({ ts: now(), equity: portfolio().equity });
    if (db.equity.length > 2000) db.equity.shift();
    changed = true;
  }
  if (changed) save();
}

/** Minimal WebSocket look-alike that the quote stream can use. */
export class FakeSocket {
  static OPEN = 1;
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private off: () => void;
  constructor(_url: string) {
    const l: Listener = (m) => this.deliver(m);
    listeners.add(l);
    this.off = () => listeners.delete(l);
    subscribers.set(this, new Set());
    setTimeout(() => {
      this.readyState = 1;
      this.onopen?.();
      this.deliver({ type: "status", data: status() });
    }, 0);
  }
  deliver(msg: Row) {
    if (this.readyState === 1) this.onmessage?.({ data: JSON.stringify(msg) });
  }
  send(text: string) {
    const msg = JSON.parse(text);
    const syms = new Set<string>((msg.symbols ?? []).map((s: string) => s.trim().toUpperCase()).filter(Boolean));
    const cur = subscribers.get(this)!;
    if (msg.op === "set") subscribers.set(this, syms);
    else if (msg.op === "subscribe") syms.forEach((s) => cur.add(s));
    else if (msg.op === "unsubscribe") syms.forEach((s) => cur.delete(s));
    if ((msg.op === "set" || msg.op === "subscribe") && syms.size) this.deliver({ type: "quotes", source: "demo", data: [...syms].map((s) => demo.quote(s)) });
  }
  close() {
    this.readyState = 3;
    this.off();
    subscribers.delete(this);
  }
}

// ---------------------------------------------------------------- install
export function installStandalone() {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, location.href);
    const idx = url.pathname.indexOf("/terminal/");
    if (idx < 0) return realFetch(input, init);
    const path = url.pathname.slice(idx + "/terminal/".length);
    const method = (init?.method ?? "GET").toUpperCase();
    let body: Row = {};
    try {
      body = init?.body ? JSON.parse(String(init.body)) : {};
    } catch {
      body = {};
    }
    try {
      const data = route(method, path, url.searchParams, body);
      return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      return new Response(JSON.stringify({ detail: e instanceof Error ? e.message : String(e) }), { status, headers: { "Content-Type": "application/json" } });
    }
  };
  (window as any).__ODP_WS__ = FakeSocket;
  setInterval(tick, 1000);
}
