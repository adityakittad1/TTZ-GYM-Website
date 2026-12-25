import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './LadiesFloorVideo.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * LadiesFloorVideo — Full-width cinematic video section
 * Placed immediately after Hero. Contains no text, headings, buttons, or overlays
 * so the video's own embedded typography remains completely unobstructed.
 */
const LadiesFloorVideo = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);

  // Scroll-driven cinematic entrance & depth transition (GSAP + ScrollTrigger)
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      gsap.set(stage, { clearProps: 'all', opacity: 1, scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        {
          scale: 0.94,
          y: 36,
          opacity: 0.35,
          rotateX: 3.5,
          transformPerspective: 1200,
          transformOrigin: 'center top',
        },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          rotateX: 0,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'top 22%',
            scrub: 1,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  // Play video only when near/in viewport to optimize performance & battery
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const playPromise = video.play();
            if (playPromise !== undefined) {
              playPromise.catch(() => {
                // Autoplay may be blocked by browser policy; muted + playsInline handles most cases
              });
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="ladies-floor-video"
      className="ladies-floor-video"
      aria-label="Ladies Fitness Floor Video"
      ref={sectionRef}
    >
      <div className="ladies-floor-video__stage" ref={stageRef}>
        <video
          ref={videoRef}
          className="ladies-floor-video__media"
          src="/videos/ladies-floor.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
        />
      </div>
    </section>
  );
};

export default LadiesFloorVideo;

