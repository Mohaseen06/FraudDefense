import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

const stats = [
  { label: 'PR-AUC', value: .8685, format: (value) => value.toFixed(3), note: 'Holdout average precision' },
  { label: 'Review queue', value: .0053, format: (value) => `${(value * 100).toFixed(2)}%`, note: 'Borderline + high traffic' },
  { label: 'Recall', value: .8545, format: (value) => `${(value * 100).toFixed(2)}%`, note: 'Fraud caught in review queue' },
  { label: 'P95 latency', value: 51.73, format: (value) => `${value.toFixed(1)} ms`, note: 'Local scoring response' },
];

function CountValue({ stat }) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const [value, setValue] = useState(reducedMotion ? stat.value : 0);

  useEffect(() => {
    if (reducedMotion) return undefined;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / 1100);
        setValue(stat.value * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      observer.disconnect();
    }, { threshold: .35 });
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reducedMotion, stat.value]);

  return <strong ref={ref}>{stat.format(value)}</strong>;
}

export function StatsSection() {
  return <section className="stats-section">
    <div className="section-intro"><span>02 / MEASURED</span><h2>Signals, not<br /><em>guesswork.</em></h2></div>
    <div className="stats-grid">{stats.map((stat, index) => <motion.article key={stat.label} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .35 }} transition={{ delay: index * .08 }}>
      <span>{String(index + 1).padStart(2, '0')} / {stat.label}</span><CountValue stat={stat} /><p>{stat.note}</p>
    </motion.article>)}</div>
  </section>;
}
