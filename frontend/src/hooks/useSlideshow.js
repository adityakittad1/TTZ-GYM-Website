import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * useSlideshow — manages hero background 3D carousel state
 * Tracks currentIndex, prevIndex, and direction for seamless overlapping
 * 3D transitions with zero blank frames.
 *
 * @param {string[]} images - array of image paths/URLs
 * @param {number} interval - ms between slides (default 6000)
 */
const useSlideshow = (images = [], interval = 6000) => {
  const [state, setState] = useState({
    currentIndex: 0,
    prevIndex: null,
    direction: 1,
  });
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const count = images.length;

  const advance = useCallback(() => {
    if (count <= 1) return;
    setState((prev) => ({
      currentIndex: (prev.currentIndex + 1) % count,
      prevIndex: prev.currentIndex,
      direction: 1,
    }));
  }, [count]);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    timerRef.current = setInterval(advance, interval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [advance, interval, isPaused, count]);

  const goTo = useCallback(
    (index) => {
      if (count <= 1) return;
      setState((prev) => {
        if (index === prev.currentIndex) return prev;
        const dir = index > prev.currentIndex ? 1 : -1;
        return {
          currentIndex: index,
          prevIndex: prev.currentIndex,
          direction: dir,
        };
      });
    },
    [count]
  );

  const goNext = useCallback(() => {
    advance();
  }, [advance]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setState((prev) => ({
      currentIndex: (prev.currentIndex - 1 + count) % count,
      prevIndex: prev.currentIndex,
      direction: -1,
    }));
  }, [count]);

  const pause = useCallback(() => setIsPaused(true), []);
  const resume = useCallback(() => setIsPaused(false), []);

  return {
    currentIndex: state.currentIndex,
    prevIndex: state.prevIndex,
    direction: state.direction,
    nextIndex: (state.currentIndex + 1) % Math.max(count, 1),
    isTransitioning: false,
    goTo,
    goNext,
    goPrev,
    pause,
    resume,
  };
};

export default useSlideshow;
