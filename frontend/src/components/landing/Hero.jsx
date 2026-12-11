import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

const tickerItems = [
  ['TX-8402', 'LONDON', '$1,842', 'HIGH', '0.94'],
  ['TX-8403', 'TORONTO', '$86', 'LOW', '0.12'],
  ['TX-8404', 'DUBAI', '$2,490', 'HIGH', '0.89'],
  ['TX-8405', 'BERLIN', '$421', 'BORDERLINE', '0.63'],
  ['TX-8406', 'TOKYO', '$54', 'LOW', '0.08'],
];

export function Hero() {
  const reducedMotion = useReducedMotion();
  const [latency, setLatency] = useState(38);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const interval = setInterval(() => setLatency(32 + Math.round(Math.random() * 16)), 1600);
    return () => clearInterval(interval);
  }, [reducedMotion]);

  const openDashboard = () => { window.location.href = '/?app=1#/dashboard'; };

  return <section className="landing-hero" aria-labelledby="landing-title">
    <div className="hero-grid" aria-hidden="true" />
    <div className="hero-meta"><span>PAYMENTS INTELLIGENCE / 2026</span><span>LIVE SYSTEM <i /></span></div>
    <motion.div className="hero-title-wrap" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: reducedMotion ? 0 : 1.35 }}>
      <p className="hero-kicker">Every transaction tells a story.</p>
      <h1 id="landing-title"><span>FRAUD</span><span className="outline-word">DEFENSE</span></h1>
    </motion.div>
    <div className="hero-bottom">
      <p>One real-time system for detecting risk, investigating signals, and helping analysts make faster decisions.</p>
      <button className="hero-cta" type="button" onClick={openDashboard}><span>Open dashboard</span><b>↗</b></button>
      <div className="latency-card"><small>MODEL LATENCY</small><strong>{latency}<i>ms</i></strong><span><b style={{ width: `${Math.min(100, latency * 2)}%` }} /></span></div>
    </div>
    <div className="ticker" aria-label="Live transaction ticker">
      <div className="ticker-track">{[...tickerItems, ...tickerItems].map(([id, city, amount, tier, score], index) => <div className="ticker-item" key={`${id}-${index}`}><span>{id}</span><span>{city}</span><strong>{amount}</strong><b className={`tier-${tier.toLowerCase()}`}>{tier}</b><code>{score}</code></div>)}</div>
    </div>
  </section>;
}
