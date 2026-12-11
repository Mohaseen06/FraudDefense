import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

const steps = [
  { number: '01', title: 'Transaction arrives', copy: 'Payment context enters the system with amount, merchant, location and customer history.', color: '#22D3EE' },
  { number: '02', title: 'Model scores it', copy: 'A trained pipeline transforms the signal and returns a probability in milliseconds.', color: '#7C3AED' },
  { number: '03', title: 'Risk gets a tier', copy: 'Low, borderline and high are kept separate, so the right work reaches the right queue.', color: '#FBBF24' },
  { number: '04', title: 'Agents investigate', copy: 'Specialist signals are assembled into a clear, evidence-led investigation trace.', color: '#FF4D6D' },
  { number: '05', title: 'Analyst decides', copy: 'A human reviews the recommendation, adds context and closes the loop.', color: '#E5FF3D' },
];

export function PipelineStory() {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setActiveIndex(Math.min(steps.length - 1, Math.floor(value * steps.length)));
  });

  return <section ref={sectionRef} className="pipeline-story" style={{ background: steps[activeIndex].color }}>
    <div className="pipeline-sticky">
      <div className="pipeline-heading"><span>HOW IT WORKS</span><h2>FROM SIGNAL<br />TO <em>DECISION.</em></h2></div>
      <div className="pipeline-diagram" aria-label="Five-stage fraud detection pipeline">
        <svg viewBox="0 0 760 210" role="img">
          <defs><linearGradient id="pipeline-line" x1="0" x2="1"><stop offset="0" stopColor="#0B0B12"/><stop offset="1" stopColor="#F5F5F0"/></linearGradient></defs>
          <motion.path d="M38 105 H722" fill="none" stroke="url(#pipeline-line)" strokeWidth="2" strokeDasharray="8 8" style={{ pathLength: reducedMotion ? 1 : scrollYProgress }} />
          {steps.map((step, index) => <g key={step.number} transform={`translate(${45 + index * 168} 105)`}><motion.circle r="24" fill="#0B0B12" stroke="#F5F5F0" strokeWidth="2" animate={{ scale: activeIndex >= index ? 1.18 : 1 }} /><text textAnchor="middle" y="5" fill="#F5F5F0" fontSize="13" fontFamily="JetBrains Mono">{step.number}</text></g>)}
          <motion.circle r="7" fill="#E5FF3D" animate={{ cx: 45 + activeIndex * 168 }} />
        </svg>
      </div>
      <div className="pipeline-copy">{steps.map((step, index) => <motion.article key={step.number} animate={{ opacity: activeIndex === index ? 1 : .18, y: activeIndex === index ? 0 : 18 }}><span>{step.number}</span><h3>{step.title}</h3><p>{step.copy}</p></motion.article>)}</div>
    </div>
  </section>;
}
