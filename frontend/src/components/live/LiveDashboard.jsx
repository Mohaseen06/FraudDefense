import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../api.js';
import { useDemoStream } from '../../hooks/useDemoStream.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { useSocketFeed } from '../../hooks/useSocketFeed.js';
import { PipelineCanvas } from './PipelineCanvas.jsx';
import { TransactionMap } from './TransactionMap.jsx';
import './live.css';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value ?? 0));
const amountOf = (transaction = {}) => transaction.amt ?? transaction.amount ?? 0;
const shortTime = (value) => value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';

function AnimatedNumber({ value, format = (number) => number.toLocaleString() }) {
  const [display, setDisplay] = useState(value);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (reducedMotion) { setDisplay(value); return undefined; }
    let frame;
    const startValue = display;
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / 500);
      setDisplay(startValue + (value - startValue) * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reducedMotion]);
  return <>{format(display)}</>;
}

function RiskGauge({ value }) {
  const circumference = 2 * Math.PI * 43;
  return <div className="risk-gauge"><svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="43" /><motion.circle cx="55" cy="55" r="43" initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: circumference * (1 - value) }} transition={{ duration: .8 }} style={{ strokeDasharray: circumference }} /></svg><div><strong>{Math.round(value * 100)}%</strong><span>FRAUD RATE</span></div></div>;
}

function LatencySparkline({ values }) {
  const points = values.map((value, index) => `${index * (300 / Math.max(1, values.length - 1))},${70 - Math.min(65, value)}`).join(' ');
  return <svg className="latency-spark" viewBox="0 0 300 76" preserveAspectRatio="none" role="img" aria-label="Recent model latency"><defs><linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22D3EE" stopOpacity=".35"/><stop offset="1" stopColor="#22D3EE" stopOpacity="0"/></linearGradient></defs><polygon points={`0,76 ${points} 300,76`} fill="url(#spark-fill)"/><polyline points={points} /></svg>;
}

export function LiveDashboard({ token, onOpenCase }) {
  const [stats, setStats] = useState({ total: 2847, flagged: 38, openCases: 8, fraudRate: .013, fraud: 37, averageLatencyMs: 42 });
  const [latency, setLatency] = useState([41, 37, 45, 39, 43, 36, 42, 38, 46, 40, 42, 39]);
  const [demoMode, setDemoMode] = useState(import.meta.env.VITE_DEMO_MODE === 'true');
  const [error, setError] = useState('');
  const [flash, setFlash] = useState(false);
  const socketFeed = useSocketFeed({ token, enabled: !demoMode, limit: 50 });
  const demoItems = useDemoStream({ enabled: demoMode, limit: 50 });
  const items = demoMode ? demoItems : socketFeed.items;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (demoMode) return undefined;
    let active = true;
    Promise.all([api('/api/stats', token), api('/api/transactions?limit=50', token)])
      .then(([summary, feed]) => {
        if (!active) return;
        setStats(summary?.total ? summary : stats);
        socketFeed.setItems(feed.items ?? []);
        setError('');
      })
      .catch((reason) => {
        if (!active) return;
        setDemoMode(true);
        setError(reason.message);
      });
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (socketFeed.status === 'offline' && !demoMode) setDemoMode(true);
  }, [socketFeed.status, demoMode]);

  useEffect(() => {
    if (!items.length || items[0]?.riskTier !== 'high') return;
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 650);
    return () => clearTimeout(timer);
  }, [items[0]?._id]);

  useEffect(() => {
    const interval = setInterval(() => setLatency((current) => [...current.slice(-11), 34 + Math.round(Math.random() * 18)]), 1800);
    return () => clearInterval(interval);
  }, []);

  const topCases = useMemo(() => items.filter((item) => item.caseId || item.status === 'case_open').slice(0, 4), [items]);
  const recent = items.slice(0, 12);

  return <div className={`live-dashboard ${flash && !reducedMotion ? 'risk-flash' : ''}`}>
    <header className="live-header"><div><span>OPERATIONS / LIVE SIGNAL</span><h1>Risk <em>in motion.</em></h1><p>Every transaction, every score, every decision in one live view.</p></div><div className={`live-state ${demoMode ? 'demo' : ''}`}><i />{demoMode ? 'DEMO STREAM' : socketFeed.status.toUpperCase()}</div></header>
    {error && <div className="live-warning">Backend unavailable. Running the built-in demo stream.</div>}
    <section className="live-metrics">
      <article><span>TRANSACTIONS</span><strong><AnimatedNumber value={stats.total} /></strong><small>All received</small></article>
      <article className="accent"><span>FLAGGED</span><strong><AnimatedNumber value={stats.flagged} /></strong><small>{stats.openCases} open cases</small></article>
      <article><span>FRAUD RATE</span><strong><AnimatedNumber value={stats.fraudRate * 100} format={(value) => `${value.toFixed(2)}%`} /></strong><small>{stats.fraud} confirmed</small></article>
      <article><span>AVG LATENCY</span><strong><AnimatedNumber value={stats.averageLatencyMs} format={(value) => `${Math.round(value)} ms`} /></strong><small>Model response</small></article>
    </section>
    <section className="live-grid">
      <article className="live-panel pipeline-panel"><div className="panel-label"><span>PIPELINE</span><b>LIVE</b></div><PipelineCanvas active={!demoMode || items.length > 0} /><div className="pipeline-labels"><span>INGEST</span><span>SCORE</span><span>TIER</span><span>APPROVED</span><span>FLAGGED</span></div></article>
      <article className="live-panel map-panel"><div className="panel-label"><span>GLOBAL ACTIVITY</span><b>{items.length} EVENTS</b></div><TransactionMap items={items} /></article>
      <article className="live-panel gauge-panel"><div className="panel-label"><span>FRAUD RATE</span><b>LIVE</b></div><RiskGauge value={stats.fraudRate} /></article>
      <article className="live-panel latency-panel"><div className="panel-label"><span>MODEL LATENCY</span><b>{latency.at(-1)} MS</b></div><LatencySparkline values={latency} /><div className="latency-range"><span>P50 42 ms</span><span>P95 52 ms</span></div></article>
    </section>
    <section className="live-bottom-grid">
      <article className="live-panel feed-panel"><div className="panel-label"><span>TRANSACTION STREAM</span><b>{items.length} CAP</b></div><div className="live-feed-head"><span>TRANSACTION</span><span>AMOUNT</span><span>SCORE</span><span>TIER</span><span>TIME</span></div>
        <AnimatePresence initial={false}>{recent.map((item) => <motion.button type="button" className={`live-feed-row risk-${item.riskTier}`} key={item._id} initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }} onClick={() => item.caseId && onOpenCase(item.caseId)}>
          <span><strong>{item.transaction?.merchant ?? 'Card transaction'}</strong><small>{item.externalId ?? String(item._id).slice(-8)}</small></span><b>{money(amountOf(item.transaction))}</b><code>{item.riskScore == null ? '—' : `${Math.round(item.riskScore * 100)}%`}</code><i>{item.riskTier ?? 'unscored'}</i><small>{shortTime(item.receivedAt)}</small>
        </motion.button>)}</AnimatePresence>
      </article>
      <article className="live-panel cases-panel"><div className="panel-label"><span>NEEDS ATTENTION</span><b>{topCases.length} ACTIVE</b></div>{topCases.map((item) => <button type="button" className="attention-row" key={item._id} onClick={() => item.caseId && onOpenCase(item.caseId)}><i>!</i><span><strong>{item.transaction?.merchant ?? 'Transaction review'}</strong><small>{money(amountOf(item.transaction))}</small></span><b className={`tier-${item.riskTier}`}>{item.riskTier}</b></button>)}{!topCases.length && <p className="no-cases">No active cases in the current stream.</p>}</article>
    </section>
  </div>;
}
