import React from 'react';

const tech = ['REACT', 'VITE', 'SOCKET.IO', 'FASTAPI', 'XGBOOST', 'MONGODB', 'MOTION', 'LENIS'];

export function TechFooter() {
  const openDashboard = () => { window.location.href = '/?app=1#/dashboard'; };
  return <>
    <section className="tech-marquee" aria-label="Technology stack"><div>{[...tech, ...tech].map((item, index) => <span key={`${item}-${index}`}>{item}<i>✦</i></span>)}</div></section>
    <footer className="landing-footer"><div><span>READY WHEN YOU ARE</span><h2>OPEN THE<br /><em>DASHBOARD.</em></h2></div><button type="button" onClick={openDashboard}>Enter workspace <b>↗</b></button><p>Fraud Defense / Real-time payments intelligence</p></footer>
  </>;
}
