import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useDemoStream } from '../../hooks/useDemoStream.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);

export function LiveDemo() {
  const items = useDemoStream();
  const reducedMotion = useReducedMotion();
  return <section className="live-demo-section">
    <div className="demo-copy"><span>04 / LIVE DEMO</span><h2>Watch risk<br /><em>move.</em></h2><p>Every incoming transaction is scored, tiered and added to the live evidence stream.</p><div className="demo-status"><i /> CLIENT-SIDE STREAM ACTIVE</div></div>
    <div className="demo-feed" aria-label="Simulated live transaction feed">
      <div className="demo-feed-head"><span>EVENT</span><span>MERCHANT</span><span>AMOUNT</span><span>RISK</span></div>
      <AnimatePresence initial={false}>{items.slice(0, 8).map((item) => <motion.div className={`demo-row risk-${item.riskTier}`} key={item._id} initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 60, scale: .97 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 28 }}>
        <span>{item.externalId}</span><strong>{item.transaction.merchant}<small>{item.transaction.city} / {item.transaction.category}</small></strong><b>{money(item.transaction.amt)}</b><i>{item.riskTier}<small>{Math.round(item.riskScore * 100)}%</small></i>
      </motion.div>)}</AnimatePresence>
    </div>
  </section>;
}
