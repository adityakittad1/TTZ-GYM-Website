import React, { useEffect, useState } from 'react';
import './ScrollProgressRail.css';

const CHAPTERS = [
  { id: 'home', label: '01 · Floor 01' },
  { id: 'ladies-floor-video', label: '02 · Ladies Floor' },
  { id: 'about', label: '03 · Studio' },
  { id: 'services', label: '04 · Programs' },
  { id: 'membership', label: '05 · Plans' },
  { id: 'contact', label: '06 · Join' },
];

/**
 * ScrollProgressRail — Whisper-thin architectural floor & chapter indicator
 * Shown only on wide desktop viewports (>= 1280px) so mobile & tablet stay clean.
 */
const ScrollProgressRail = () => {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setProgress(pct);

      const midY = window.scrollY + window.innerHeight * 0.4;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= midY) {
          current = ch.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    import('../lib/scrollInit')
      .then(({ getLenis }) => {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(el, { duration: 1.4 });
        else el.scrollIntoView({ behavior: 'smooth' });
      })
      .catch(() => el.scrollIntoView({ behavior: 'smooth' }));
  };

  return (
    <aside className="scroll-rail" aria-label="Page section progress">
      <div className="scroll-rail__track" aria-hidden="true">
        <div
          className="scroll-rail__fill"
          style={{ transform: `scaleY(${progress})` }}
        />
      </div>
      <nav className="scroll-rail__dots">
        {CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => jumpTo(ch.id)}
            className={`scroll-rail__item ${activeId === ch.id ? 'scroll-rail__item--active' : ''}`}
            aria-label={`Jump to ${ch.label}`}
          >
            <span className="scroll-rail__label">{ch.label}</span>
            <span className="scroll-rail__pip" aria-hidden="true" />
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default ScrollProgressRail;

