import React, { useEffect, useState } from 'react';
import { api } from '../../api.js';
import './case-model.css';

const demoCases = [
  { _id: 'demo-case-1', transaction: { merchant: 'Velocity Auto Parts', category: 'automotive', amt: 1847.25 }, riskTier: 'high', riskScore: .94, status: 'awaiting_human', createdAt: '2026-12-11T02:58:00Z' },
  { _id: 'demo-case-2', transaction: { merchant: 'Northline Airlines', category: 'travel', amt: 2896.4 }, riskTier: 'high', riskScore: .88, status: 'pending_investigation', createdAt: '2026-12-11T02:51:00Z' },
  { _id: 'demo-case-3', transaction: { merchant: 'Nova Electronics', category: 'shopping', amt: 1244.9 }, riskTier: 'borderline', riskScore: .67, status: 'pending_investigation', createdAt: '2026-12-11T02:43:00Z' },
  { _id: 'demo-case-4', transaction: { merchant: 'Cloudbox Media', category: 'subscription', amt: 619 }, riskTier: 'high', riskScore: .83, status: 'awaiting_human', createdAt: '2026-12-11T02:36:00Z' },
];
const demoMode = import.meta.env.VITE_DEMO_MODE === 'true';
const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value ?? 0));
const amountOf = (transaction = {}) => transaction.amt ?? transaction.amount ?? 0;
const shortDate = (value) => value ? new Date(value).toLocaleString() : '—';

export function Cases({ token, onOpenCase }) {
  const [status, setStatus] = useState('');
  const [data, setData] = useState(demoMode ? demoCases : []);
  const [error, setError] = useState('');

  useEffect(() => {
    if (demoMode) return undefined;
    api(`/api/cases?limit=100${status ? `&status=${status}` : ''}`, token).then((result) => { setData(result.items); setError(''); }).catch((reason) => setError(reason.message));
  }, [status, token]);

  const visible = status ? data.filter((item) => item.status === status) : data;
  return <div className="cases-page"><header className="cases-header"><div><span>INVESTIGATION / QUEUE</span><h1>Cases <em>in review.</em></h1><p>Prioritize evidence, decide with context, close the loop.</p></div><div className="case-count"><strong>{visible.length}</strong><span>ACTIVE CASES</span></div></header>{error && <div className="case-alert">{error}</div>}<section className="cases-table-panel"><div className="cases-toolbar"><span>CASE QUEUE</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="pending_investigation">Pending investigation</option><option value="awaiting_human">Awaiting analyst</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div><div className="cases-table">{visible.map((item) => <button type="button" key={item._id} onClick={() => onOpenCase(item._id)}><span className={`case-status-dot risk-${item.riskTier}`} /><div><strong>{item.transaction?.merchant ?? 'Card transaction'}</strong><small>#{String(item._id).slice(-7).toUpperCase()} / {item.transaction?.category ?? 'Unknown category'}</small></div><b>{money(amountOf(item.transaction))}</b><span className={`case-risk-chip risk-${item.riskTier}`}>{item.riskTier} / {Math.round(item.riskScore * 100)}%</span><span className="case-state">{item.status.replaceAll('_', ' ')}</span><time>{shortDate(item.createdAt)}</time><i>↗</i></button>)}</div>{!visible.length && <p className="no-cases">No cases match this filter.</p>}</section></div>;
}
