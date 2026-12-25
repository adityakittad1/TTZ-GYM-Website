import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import './LadiesFloorEntrance.css';

/**
 * LadiesFloorEntrance — Architectural Floor Directory Plaque inside Hero.
 *
 * Designed to feel like a physical architectural directory in the TTZ building
 * pointing to the Dedicated Ladies' Fitness Floor, without obstructing the
 * existing Unisex Gym hero slider, typography, or primary CTAs.
 */
const LadiesFloorEntrance = () => {
  const handleExploreClick = () => {
    const target = document.getElementById('ladies-floor-video');
    if (!target) return;

    const scrollDistance = Math.max(0, target.offsetHeight - window.innerHeight);
    const destinationY = target.offsetTop + scrollDistance * 0.8;

    import('../lib/scrollInit')
      .then(({ getLenis }) => {
        const lenis = getLenis();
        if (lenis) {
          lenis.scrollTo(destinationY, { duration: 2.0 });
        } else {
          window.scrollTo({ top: destinationY, behavior: 'smooth' });
        }
      })
      .catch(() => window.scrollTo({ top: destinationY, behavior: 'smooth' }));
  };

  return (
    <aside
      className="floor-entrance"
      aria-label="Ladies' Fitness Floor Entrance"
    >
      <div className="floor-entrance__accent-bar" aria-hidden="true" />
      <div className="floor-entrance__body">
        <div className="floor-entrance__meta">
          <span className="floor-entrance__level">FLOOR 02</span>
          <span className="floor-entrance__dot" aria-hidden="true" />
          <span className="floor-entrance__zone">WOMEN&apos;S ZONE</span>
        </div>

        <h2 className="floor-entrance__title">LADIES&apos; FITNESS FLOOR</h2>

        <p className="floor-entrance__desc">
          Discover a dedicated fitness environment.
        </p>

        <button
          type="button"
          className="floor-entrance__cta"
          onClick={handleExploreClick}
        >
          <span>EXPLORE THE FLOOR</span>
          <ArrowDownRight size={15} className="floor-entrance__cta-icon" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
};

export default LadiesFloorEntrance;

