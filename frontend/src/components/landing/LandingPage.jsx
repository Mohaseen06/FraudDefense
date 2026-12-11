import React, { lazy, Suspense } from 'react';
import { AppLoader } from '../shared/AppLoader.jsx';
import { Hero } from './Hero.jsx';
import { PipelineStory } from './PipelineStory.jsx';

const StatsSection = lazy(() => import('./StatsSection.jsx').then((module) => ({ default: module.StatsSection })));
const AgentStrip = lazy(() => import('./AgentStrip.jsx').then((module) => ({ default: module.AgentStrip })));
const LiveDemo = lazy(() => import('./LiveDemo.jsx').then((module) => ({ default: module.LiveDemo })));
const TechFooter = lazy(() => import('./TechFooter.jsx').then((module) => ({ default: module.TechFooter })));

export function LandingPage() {
  return <AppLoader><main className="landing-page">
    <Hero />
    <PipelineStory />
    <Suspense fallback={<div className="section-loading">Loading evidence…</div>}><StatsSection /></Suspense>
    <Suspense fallback={<div className="section-loading">Loading specialists…</div>}><AgentStrip /></Suspense>
    <Suspense fallback={<div className="section-loading">Starting live stream…</div>}><LiveDemo /></Suspense>
    <Suspense fallback={<div className="section-loading">Loading stack…</div>}><TechFooter /></Suspense>
  </main></AppLoader>;
}
