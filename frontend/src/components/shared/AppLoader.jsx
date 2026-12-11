import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export function AppLoader({ children }) {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(100);
      setVisible(false);
      return undefined;
    }

    const started = performance.now();
    let frame;
    const tick = (now) => {
      const next = Math.min(100, Math.round(((now - started) / 1500) * 100));
      setProgress(next);
      if (next < 100) frame = requestAnimationFrame(tick);
      else setTimeout(() => setVisible(false), 140);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  return <>
    <AnimatePresence>{visible && <motion.div className="app-loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}>
      <button type="button" className="loader-skip" onClick={() => setVisible(false)}>Skip intro</button>
      <div className="loader-mark"><span>FD</span><small>SCORING PIPELINE</small></div>
      <div className="loader-count">{String(progress).padStart(3, '0')}<span>%</span></div>
      <div className="loader-track"><motion.span animate={{ width: `${progress}%` }} /></div>
      <p>Ingesting signal / resolving risk / preparing workspace</p>
    </motion.div>}</AnimatePresence>
    <motion.div initial={{ opacity: reducedMotion ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ delay: reducedMotion ? 0 : 1.25, duration: .45 }}>{children}</motion.div>
  </>;
}
