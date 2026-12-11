import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export function PipelineCanvas({ active = false }) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    let frame;
    let width = 0;
    let height = 0;
    const particles = Array.from({ length: reducedMotion ? 12 : 34 }, (_, index) => ({
      progress: (index / 34) % 1,
      speed: .0018 + Math.random() * .0022,
      branch: index % 5 === 0 ? 1 : 0,
      size: 1 + Math.random() * 2,
    }));

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = () => {
      context.clearRect(0, 0, width, height);
      const stages = [width * .12, width * .38, width * .62, width * .82];
      const center = height * .5;
      context.strokeStyle = '#ffffff1d'; context.lineWidth = 1;
      context.beginPath(); context.moveTo(stages[0], center); context.lineTo(stages[3], center); context.stroke();
      context.beginPath(); context.moveTo(stages[2], center); context.lineTo(width * .94, height * .28); context.moveTo(stages[2], center); context.lineTo(width * .94, height * .72); context.stroke();
      stages.forEach((x, index) => { context.fillStyle = index === 3 ? '#E5FF3D' : '#22D3EE'; context.beginPath(); context.arc(x, center, index === 3 ? 7 : 5, 0, Math.PI * 2); context.fill(); });
      particles.forEach((particle) => {
        if (!reducedMotion && active) particle.progress = (particle.progress + particle.speed) % 1;
        const split = particle.progress > .67;
        const x = split ? stages[2] + (width * .94 - stages[2]) * ((particle.progress - .67) / .33) : stages[0] + (stages[2] - stages[0]) * (particle.progress / .67);
        const y = split ? center + (particle.branch ? 1 : -1) * (height * .22) * ((particle.progress - .67) / .33) : center;
        context.fillStyle = particle.branch ? '#FF4D6D' : '#22D3EE'; context.beginPath(); context.arc(x, y, particle.size, 0, Math.PI * 2); context.fill();
      });
      if (!reducedMotion) frame = requestAnimationFrame(draw);
    };

    resize(); draw();
    const observer = new ResizeObserver(resize); observer.observe(canvas);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [active, reducedMotion]);

  return <canvas ref={canvasRef} className="pipeline-canvas" aria-label="Live transaction pipeline visualization" />;
}
