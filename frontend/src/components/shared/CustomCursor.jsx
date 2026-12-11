import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export function CustomCursor() {
  const cursorRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return undefined;

    const cursor = cursorRef.current;
    const move = (event) => {
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    };
    const enter = () => cursor.classList.add('cursor-active');
    const leave = () => cursor.classList.remove('cursor-active');
    const interactive = [...document.querySelectorAll('a, button, input, textarea, select, [role="button"]')];

    window.addEventListener('pointermove', move, { passive: true });
    interactive.forEach((element) => {
      element.addEventListener('pointerenter', enter);
      element.addEventListener('pointerleave', leave);
    });

    return () => {
      window.removeEventListener('pointermove', move);
      interactive.forEach((element) => {
        element.removeEventListener('pointerenter', enter);
        element.removeEventListener('pointerleave', leave);
      });
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;
  return <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}
