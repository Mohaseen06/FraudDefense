import React from 'react';

const agents = [
  ['01', 'Supervisor', 'Routes every investigation and keeps the evidence coherent.'],
  ['02', 'Customer history', 'Compares the transaction with prior customer behavior.'],
  ['03', 'Merchant + location', 'Checks merchant patterns, distance and geography.'],
  ['04', 'Policy RAG', 'Grounds recommendations in the active fraud policy.'],
  ['05', 'Decision', 'Turns the evidence into a clear analyst recommendation.'],
  ['06', 'Critic', 'Challenges weak reasoning before the result is presented.'],
];

export function AgentStrip() {
  return <section className="agents-section">
    <div className="section-intro light"><span>03 / INVESTIGATION</span><h2>Specialists,<br /><em>one verdict.</em></h2></div>
    <div className="agent-strip" tabIndex="0">{agents.map(([number, title, copy]) => <article className="agent-card" key={title}><span>{number}</span><div className="agent-glyph" aria-hidden="true"><i /><i /><i /></div><h3>{title}</h3><p>{copy}</p><b>+</b></article>)}</div>
  </section>;
}
