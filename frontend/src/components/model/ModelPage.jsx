import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../../api.js';
import '../cases/case-model.css';

const formatMetric = (value) => Number.isFinite(Number(value)) ? `${(Number(value) * 100).toFixed(1)}%` : '—';
const shortDate = (value) => value ? new Date(value).toLocaleString() : '—';
const demoMode = import.meta.env.VITE_DEMO_MODE === 'true';
const demoMetrics = {
  created_at: '2026-12-10T17:19:50Z', precision: .9625, recall: .8556, f1: .9059, pr_auc: .9199,
  time_split: { train_rows: 9600, validation_rows: 2400 }, fraud_counts: { train: 351, validation: 90 },
  holdout_evaluation: { pr_auc: .8685, metrics_at_review_queue_threshold: { precision: .619, recall: .8545, f1: .718 }, tiers: {
    low: { count: 552758, share: .9947, fraud_rate: .00056 }, borderline: { count: 1111, share: .002, fraud_rate: .1737 }, high: { count: 1850, share: .0033, fraud_rate: .8865 },
  } },
};

function MetricCard({ label, value, detail, index }) {
  return <motion.article initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .08 }}><span>{String(index + 1).padStart(2, '0')} / {label}</span><strong>{formatMetric(value)}</strong><small>{detail}</small></motion.article>;
}

export function ModelPage({ token }) {
  const [metrics, setMetrics] = useState(demoMode ? demoMetrics : null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (demoMode) return undefined;
    api('/api/model-info', token).then(setMetrics).catch((reason) => setError(reason.message));
  }, [token]);

  if (error) return <div className="model-page"><div className="model-error">{error}</div></div>;
  if (!metrics) return <div className="model-loading"><span>LOADING EVALUATION</span><strong>Reading model metrics…</strong></div>;
  if (metrics.status === 'not_trained') return <div className="model-page"><header className="model-header"><div><span>MODEL / STATUS</span><h1>Not <em>trained.</em></h1></div></header><section className="model-empty">Run the training script to create model artifacts.</section></div>;

  const holdout = metrics.holdout_evaluation;
  const queue = holdout?.metrics_at_review_queue_threshold ?? {};
  return <div className="model-page">
    <header className="model-header"><div><span>MODEL / PERFORMANCE</span><h1>Measured <em>precision.</em></h1><p>Validation and holdout performance for the active fraud model.</p></div><div className="model-status"><i /> MODEL ACTIVE</div></header>
    <section className="model-metrics">{[
      ['Precision', metrics.precision, 'At 0.50 threshold'], ['Recall', metrics.recall, 'Fraud captured'], ['F1 score', metrics.f1, 'Precision / recall balance'], ['PR-AUC', metrics.pr_auc, 'Average precision']
    ].map(([label, value, detail], index) => <MetricCard key={label} label={label} value={value} detail={detail} index={index} />)}</section>
    <section className="model-explainer"><div><span>PLAIN LANGUAGE</span><h2>Precision asks:<br /><em>when we flag it,<br />how often are we right?</em></h2></div><div><p>Recall asks a different question: of all the fraud that actually occurred, how much did the model catch?</p><p>A strong model keeps both useful. Precision protects analysts from noisy queues; recall protects the payment flow from missed fraud.</p><div className="precision-recall-bar"><span style={{ width: `${Number(metrics.precision ?? 0) * 100}%` }}><b>PRECISION</b></span><span style={{ width: `${Number(metrics.recall ?? 0) * 100}%` }}><b>RECALL</b></span></div></div></section>
    <section className="model-grid">
      <article className="model-panel"><div className="case-panel-title"><span>EVALUATION SETUP</span><b>TIME-SPLIT</b></div><div className="model-facts"><div><span>Training rows</span><strong>{metrics.time_split?.train_rows?.toLocaleString()}</strong></div><div><span>Validation rows</span><strong>{metrics.time_split?.validation_rows?.toLocaleString()}</strong></div><div><span>Training fraud</span><strong>{metrics.fraud_counts?.train?.toLocaleString()}</strong></div><div><span>Validation fraud</span><strong>{metrics.fraud_counts?.validation?.toLocaleString()}</strong></div></div><p>Metrics generated {shortDate(metrics.created_at)}</p></article>
      <article className="model-panel"><div className="case-panel-title"><span>HOLDOUT</span><b>{holdout ? 'UNTOUCHED' : 'PENDING'}</b></div>{holdout ? <div className="holdout-results"><div><span>PR-AUC</span><strong>{formatMetric(holdout.pr_auc)}</strong></div><div><span>Queue precision</span><strong>{formatMetric(queue.precision)}</strong></div><div><span>Queue recall</span><strong>{formatMetric(queue.recall)}</strong></div><div><span>Queue F1</span><strong>{formatMetric(queue.f1)}</strong></div></div> : <p className="model-muted">No holdout evaluation artifact is available yet.</p>}</article>
    </section>
    {holdout && <section className="model-panel tier-panel"><div className="case-panel-title"><span>TRAFFIC BY RISK TIER</span><b>HOLDOUT</b></div><div className="tier-table">{['low', 'borderline', 'high'].map((tier) => { const row = holdout.tiers?.[tier] ?? {}; return <div key={tier}><span className={`tier-chip ${tier}`}>{tier}</span><strong>{Number(row.count ?? 0).toLocaleString()}</strong><small>{formatMetric(row.share)} traffic</small><small>{formatMetric(row.fraud_rate)} fraud in tier</small></div>; })}</div></section>}
  </div>;
}
