import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../../api.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import './case-model.css';

const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value ?? 0));
const amountOf = (transaction = {}) => transaction.amt ?? transaction.amount ?? 0;
const shortDate = (value) => value ? new Date(value).toLocaleString() : '—';
const demoMode = import.meta.env.VITE_DEMO_MODE === 'true';
const demoCase = {
  _id: 'demo-case-1', status: 'awaiting_human', riskTier: 'high', riskScore: .94, createdAt: '2026-12-11T02:58:00Z',
  transaction: { merchant: 'Velocity Auto Parts', category: 'automotive', amt: 1847.25, trans_date_trans_time: '2026-12-11 02:58:00', city: 'London', state: 'UK' },
  transactionId: { latencyMs: 38 },
  topContributingFeatures: [{ feature: 'distance_km', contribution: 8.74 }, { feature: 'amount', contribution: 2.18 }, { feature: 'customer_txn_count_past', contribution: -1.08 }],
  investigation: { confidence: .91, recommendation: 'Escalate for review', summary: 'The amount and location are materially unusual for the customer history.', citations: ['Fraud policy 4.2', 'Velocity risk profile', 'Geographic anomaly'], agent_trace: [
    { agent: 'Supervisor', action: 'Route investigation', summary: 'Coordinated merchant, location and customer-history specialists.', timestamp: '2026-12-11T02:58:12Z' },
    { agent: 'Customer history', action: 'Compare behavior', summary: 'Transaction is 6.4x the prior customer average.', timestamp: '2026-12-11T02:58:18Z' },
    { agent: 'Merchant + location', action: 'Verify anomaly', summary: 'Merchant category and geography both conflict with recent activity.', timestamp: '2026-12-11T02:58:24Z' },
    { agent: 'Critic', action: 'Challenge evidence', summary: 'The recommendation remains supported after conflicting signals were checked.', timestamp: '2026-12-11T02:58:31Z' },
  ] },
};

function ConfidenceDial({ value }) {
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  return <div className="confidence-dial"><svg viewBox="0 0 110 110"><circle cx="55" cy="55" r={radius} /><motion.circle cx="55" cy="55" r={radius} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: circumference * (1 - value) }} transition={{ duration: .9 }} style={{ strokeDasharray: circumference }} /></svg><div><strong>{Math.round(value * 100)}%</strong><span>CONFIDENCE</span></div></div>;
}

function Detail({ label, value }) { return <div><span>{label}</span><strong>{value || '—'}</strong></div>; }

export function CaseDetail({ token, caseId, navigate }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setItem(null); setError(''); setConfirmAction(null);
    if (demoMode) { setItem(demoCase); return undefined; }
    api(`/api/cases/${caseId}`, token).then(setItem).catch((reason) => setError(reason.message));
  }, [caseId, token]);

  async function decide(action) {
    setBusy(true); setError('');
    try {
      if (demoMode) { setItem((current) => ({ ...current, status: action === 'approve' ? 'approved' : 'rejected', analystNote: note, decidedAt: new Date().toISOString() })); setConfirmAction(null); return; }
      const result = await api(`/api/cases/${caseId}/${action}`, token, { method: 'POST', body: JSON.stringify({ note }) });
      setItem(result); setConfirmAction(null);
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }

  if (error && !item) return <div className="case-error"><button type="button" onClick={() => navigate('cases')}>← Back</button><h1>Case unavailable</h1><p>{error}</p></div>;
  if (!item) return <div className="case-loading"><span>RETRIEVING EVIDENCE</span><strong>Loading case…</strong></div>;

  const transaction = item.transaction ?? {};
  const trace = item.agentTrace?.length ? item.agentTrace : item.investigation?.agent_trace ?? [];
  const citations = item.investigation?.citations ?? item.citations ?? [];
  const confidence = Number(item.investigation?.confidence ?? item.confidence ?? item.riskScore ?? 0);
  const decided = ['approved', 'rejected'].includes(item.status);

  return <div className="case-detail-page">
    <button type="button" className="case-back" onClick={() => navigate('cases')}>← CASE QUEUE</button>
    <header className="case-header"><div><span>INVESTIGATION / {String(item._id).slice(-7).toUpperCase()}</span><h1>Decision <em>surface.</em></h1><p>Opened {shortDate(item.createdAt)}</p></div><div className={`case-risk risk-${item.riskTier}`}><span>RISK TIER</span><strong>{item.riskTier}</strong><small>{Math.round(item.riskScore * 100)}% SCORE</small></div></header>
    {error && <div className="case-alert">{error}</div>}
    <div className="case-layout">
      <main className="case-main">
        <section className="case-panel transaction-panel"><div className="case-panel-title"><span>PAYMENT DETAILS</span><b>{item.status?.replaceAll('_', ' ')}</b></div><div className="case-amount">{money(amountOf(transaction))}<small>USD</small></div><div className="case-fields"><Detail label="Merchant" value={transaction.merchant}/><Detail label="Category" value={transaction.category}/><Detail label="Transaction ID" value={transaction.trans_num ?? transaction.transaction_id}/><Detail label="Date and time" value={transaction.trans_date_trans_time}/><Detail label="Cardholder" value={[transaction.first, transaction.last].filter(Boolean).join(' ')}/><Detail label="Location" value={[transaction.city, transaction.state].filter(Boolean).join(', ')}/><Detail label="Customer job" value={transaction.job}/><Detail label="Scoring latency" value={item.transactionId?.latencyMs != null ? `${item.transactionId.latencyMs} ms` : 'Recorded with transaction'}/></div></section>
        <section className="case-panel assessment-panel"><div className="case-panel-title"><span>MODEL ASSESSMENT</span><b>{Math.round(item.riskScore * 100)}% RISK</b></div><div className="assessment-grid"><ConfidenceDial value={confidence}/><div><h2>Why this score?</h2>{item.topContributingFeatures?.length ? item.topContributingFeatures.map((feature, index) => <div className="feature-row" key={`${feature.feature}-${index}`}><span>{feature.feature}</span><b>{feature.contribution >= 0 ? '+' : ''}{Number(feature.contribution).toFixed(3)}</b></div>) : <p>No feature contributions were returned.</p>}</div></div></section>
        <section className="case-panel trace-panel"><div className="case-panel-title"><span>AGENT TRACE</span><b>{trace.length} STEPS</b></div>{trace.length ? <div className="agent-timeline">{trace.map((entry, index) => <motion.article key={`${entry.agent}-${index}`} initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * .12 }}><i>{String(index + 1).padStart(2, '0')}</i><div><span>{entry.agent}</span><strong>{entry.action}</strong><p>{entry.summary}</p><small>{shortDate(entry.timestamp)}</small></div></motion.article>)}</div> : <div className="trace-empty">No agent trace is available for this case.</div>}</section>
      </main>
      <aside className="case-aside">
        <section className="case-panel recommendation-panel"><div className="case-panel-title"><span>RECOMMENDATION</span><b>AI ASSIST</b></div><h2>{item.investigation?.recommendation ?? (item.riskTier === 'high' ? 'Escalate for review' : 'Continue monitoring')}</h2><p>{item.investigation?.summary ?? 'The model assessment is available for analyst review. Confirm the evidence before recording a decision.'}</p><div className="citation-list">{citations.length ? citations.map((citation, index) => <span key={index}>{citation.title ?? citation}</span>) : <><span>Risk model output</span><span>Transaction history</span><span>Policy threshold</span></>}</div></section>
        <section className="case-panel decision-panel"><div className="case-panel-title"><span>ANALYST DECISION</span><b>{decided ? item.status : 'PENDING'}</b></div>{decided ? <div className="decision-recorded"><i>✓</i><h2>Decision recorded</h2><p>{shortDate(item.decidedAt)}</p>{item.analystNote && <blockquote>{item.analystNote}</blockquote>}</div> : <><label>Decision note<textarea rows="4" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add the reason behind your decision…" /></label><AnimatePresence mode="wait">{confirmAction ? <motion.div className="confirm-action" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><strong>Confirm {confirmAction}?</strong><p>This will close the case and record your note.</p><div><button type="button" onClick={() => setConfirmAction(null)}>Cancel</button><button type="button" disabled={busy} onClick={() => decide(confirmAction)}>Confirm</button></div></motion.div> : <motion.div className="decision-buttons" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><button type="button" className="approve" onClick={() => setConfirmAction('approve')}>Approve <span>✓</span></button><button type="button" className="reject" onClick={() => setConfirmAction('reject')}>Reject <span>×</span></button></motion.div>}</AnimatePresence></>}</section>
      </aside>
    </div>
  </div>;
}
