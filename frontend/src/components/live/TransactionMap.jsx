import React from 'react';

const fallbackPoints = [[18, 42], [28, 33], [46, 25], [56, 38], [66, 46], [77, 30], [84, 58], [36, 64]];

export function TransactionMap({ items }) {
  const points = items.slice(0, 10).map((item, index) => {
    const transaction = item.transaction ?? {};
    const lat = Number(transaction.lat ?? transaction.latitude);
    const lon = Number(transaction.long ?? transaction.lon ?? transaction.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lon)) return [((lon + 180) / 360) * 100, ((90 - lat) / 180) * 100];
    return fallbackPoints[index % fallbackPoints.length];
  });

  return <div className="transaction-map"><svg viewBox="0 0 100 72" role="img" aria-label="World map of recent transaction locations">
    <path d="M8 18l14-8 16 4 8 9-5 9-10 2-6 13-8-4-4-13-7-5zM38 43l10-3 8 7-2 15-7 9-6-10zM56 15l12-6 22 7 5 11-14 5-8 12-11-4-7-11zM69 47l13-5 11 8-4 12-17 4-8-9z" />
    {points.map(([x, y], index) => <g key={`${x}-${y}-${index}`} className={items[index]?.riskTier === 'high' ? 'map-point high' : 'map-point'}><circle cx={x} cy={y} r="2.8" /><circle cx={x} cy={y} r="6" /></g>)}
  </svg><div className="map-label"><span>GLOBAL SIGNALS</span><strong>{points.length} active pings</strong></div></div>;
}
