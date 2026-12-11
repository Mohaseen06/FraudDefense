import { useEffect, useRef, useState } from 'react';

const merchants = ['Arc Field Labs', 'Northstar Travel', 'Lantern Market', 'Nova Systems', 'Harbor Supply', 'Aster Airlines'];
const cities = ['London', 'Toronto', 'Berlin', 'Dubai', 'Tokyo', 'Sydney'];
const categories = ['technology', 'travel', 'grocery', 'software', 'supply', 'transport'];

function makeTransaction(index) {
  const highRisk = index % 5 === 0;
  const borderline = index % 3 === 0;
  const score = highRisk ? .84 + Math.random() * .14 : borderline ? .48 + Math.random() * .25 : .08 + Math.random() * .28;
  const tier = score >= .8 ? 'high' : score >= .3 ? 'borderline' : 'low';
  return {
    _id: `demo-${Date.now()}-${index}`,
    externalId: `TX-${String(9100 + index).padStart(5, '0')}`,
    transaction: {
      merchant: merchants[index % merchants.length],
      category: categories[index % categories.length],
      amt: highRisk ? 1200 + Math.round(Math.random() * 2600) : 18 + Math.round(Math.random() * 420),
      city: cities[index % cities.length],
    },
    riskScore: score,
    riskTier: tier,
    status: tier === 'high' ? 'case_open' : 'received',
    receivedAt: new Date().toISOString(),
  };
}

export function useDemoStream({ interval = 1400, limit = 12, enabled = true } = {}) {
  const [items, setItems] = useState(() => Array.from({ length: 6 }, (_, index) => makeTransaction(index + 1)));
  const indexRef = useRef(7);
  const queuedRef = useRef([]);
  const frameRef = useRef();

  useEffect(() => {
    if (!enabled) return undefined;
    const flush = () => {
      if (queuedRef.current.length) {
        const next = queuedRef.current.splice(0);
        setItems((current) => [...next.reverse(), ...current].slice(0, limit));
      }
      frameRef.current = undefined;
    };

    const timer = setInterval(() => {
      queuedRef.current.push(makeTransaction(indexRef.current++));
      if (!frameRef.current) frameRef.current = requestAnimationFrame(flush);
    }, interval);

    return () => {
      clearInterval(timer);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [enabled, interval, limit]);

  return items;
}
