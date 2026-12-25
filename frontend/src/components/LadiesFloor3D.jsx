import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LadiesFloorVideo from './LadiesFloorVideo';
import './LadiesFloor3D.css';

gsap.registerPlugin(ScrollTrigger);

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * LadiesFloor3D — Architectural Two-Floor Transition
 *
 * Uses a transparent-alpha Three.js architectural gallery (honed obsidian floor,
 * angled monolithic wing walls, and parting architectural threshold doors with
 * restrained TTZ yellow cove lighting) layered over the native full-screen
 * HTML5 Ladies' Floor video.
 *
 * Why this architecture:
 * - Zero VideoTexture GPU upload overhead -> 60 FPS on desktop & smooth mobile.
 * - Native HTML5 <video> stays 100% sharp, full-bleed, and uncropped.
 * - Deterministic bidirectional ScrollTrigger (works identically forward,
 *   backward, fast, slow, or stopped midway).
 * - WebGL render loop pauses completely when off-screen or when the threshold
 *   doors have fully opened (progress >= 0.72).
 */
const LadiesFloor3D = () => {
  const [useFallback, setUseFallback] = useState(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduced || !isWebGLAvailable();
  });

  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    if (useFallback) return;

    const section = sectionRef.current;
    const host = canvasHostRef.current;
    const video = videoRef.current;
    if (!section || !host || !video) return;

    const isMobile = window.innerWidth < 768;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    // ── Transparent WebGL Renderer layered over the native video ──
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: 'high-performance',
        alpha: true,
      });
    } catch {
      setUseFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // ── Camera (constant 46° architectural FOV, updated only on resize) ──
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 50);
    camera.position.set(0, 1.65, 9.5);

    // ── Controlled Architectural Lighting (2 lights, no shadow-map overhead) ──
    const hemiLight = new THREE.HemisphereLight(0x2a2b34, 0x060608, 1.2);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6e6c2, 1.5);
    keyLight.position.set(2.5, 6.5, 7.0);
    scene.add(keyLight);

    // ── Disposal Tracker ──
    const disposables = [];
    const trackGeo = (g) => { disposables.push(g); return g; };
    const trackMat = (m) => { disposables.push(m); return m; };

    // ── Architectural Materials ──
    const obsidianMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0c0c10,
        roughness: 0.42,
        metalness: 0.25,
      })
    );

    const wingWallMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x09090c,
        roughness: 0.68,
        metalness: 0.18,
      })
    );

    const bronzeFrameMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x18171c,
        roughness: 0.32,
        metalness: 0.72,
      })
    );

    const goldAccentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc8a24a,
        emissive: 0xdebb68,
        emissiveIntensity: 0.6,
        roughness: 0.25,
      })
    );

    // ── 1. Foreground Gallery Floor (stops at threshold z = 0 so video behind is unobstructed) ──
    const galleryFloor = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(24, 14)),
      obsidianMat
    );
    galleryFloor.rotation.x = -Math.PI / 2;
    galleryFloor.position.set(0, 0, 7.0);
    scene.add(galleryFloor);

    // Subtle dark-bronze floor inlay guides
    const floorInlayMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b311d,
        emissive: 0x6b5528,
        emissiveIntensity: 0.22,
        roughness: 0.4,
      })
    );
    const floorGuideGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.01, 13.5));
    [-3.6, 3.6].forEach((xPos) => {
      const guide = new THREE.Mesh(floorGuideGeo, floorInlayMat);
      guide.position.set(xPos, 0.005, 6.75);
      scene.add(guide);
    });

    // ── 2. Overhead Architectural Canopy (stops at threshold z = 0) ──
    const canopy = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(24, 14)),
      wingWallMat
    );
    canopy.rotation.x = Math.PI / 2;
    canopy.position.set(0, 5.2, 7.0);
    scene.add(canopy);

    // ── 3. Flared Monolithic Wing Walls (framing depth without tunnel rings) ──
    const wingGeo = trackGeo(new THREE.BoxGeometry(0.8, 5.6, 14.5));
    const leftWing = new THREE.Mesh(wingGeo, wingWallMat);
    leftWing.position.set(-5.6, 2.7, 6.8);
    leftWing.rotation.y = 0.22;
    scene.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, wingWallMat);
    rightWing.position.set(5.6, 2.7, 6.8);
    rightWing.rotation.y = -0.22;
    scene.add(rightWing);

    // ── 4. Parting Architectural Threshold Doors (z = 0) ──
    // Two tall obsidian & brushed-bronze architectural panels that slide apart
    // smoothly as the camera approaches, revealing the Ladies' Floor video behind.
    const doorWidth = 10;
    const doorHeight = 7.5;
    const doorGeo = trackGeo(new THREE.BoxGeometry(doorWidth, doorHeight, 0.35));
    const doorTrimGeo = trackGeo(new THREE.BoxGeometry(0.06, doorHeight, 0.38));

    const leftDoorGroup = new THREE.Group();
    const leftDoorPanel = new THREE.Mesh(doorGeo, obsidianMat);
    leftDoorPanel.position.set(-doorWidth / 2, 2.7, 0);
    const leftDoorTrim = new THREE.Mesh(doorTrimGeo, goldAccentMat);
    leftDoorTrim.position.set(-0.03, 2.7, 0.02);
    leftDoorGroup.add(leftDoorPanel, leftDoorTrim);
    scene.add(leftDoorGroup);

    const rightDoorGroup = new THREE.Group();
    const rightDoorPanel = new THREE.Mesh(doorGeo, obsidianMat);
    rightDoorPanel.position.set(doorWidth / 2, 2.7, 0);
    const rightDoorTrim = new THREE.Mesh(doorTrimGeo, goldAccentMat);
    rightDoorTrim.position.set(0.03, 2.7, 0.02);
    rightDoorGroup.add(rightDoorPanel, rightDoorTrim);
    scene.add(rightDoorGroup);

    // Overhead threshold lintel that lifts out of view as doors open
    const lintel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(24, 2.5, 0.45)),
      bronzeFrameMat
    );
    lintel.position.set(0, 6.0, 0.1);
    scene.add(lintel);

    // ── State & Bidirectional Animation Control ──
    let targetProgress = 0;
    let currentProgress = 0;
    let mouseX = 0;
    let smoothMouseX = 0;
    let isInViewport = true;
    let rafId = null;

    const scheduleFrame = () => {
      if (!rafId && isInViewport) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const applySceneState = (p) => {
      // 0.00 -> 0.68: Camera glides forward & architectural doors part smoothly
      const t = THREE.MathUtils.clamp(p / 0.68, 0, 1);
      const eased = t * t * (3 - 2 * t); // smoothstep: silky in both directions

      const parallaxWeight = Math.max(0, 1 - t * 1.15);
      const camX = smoothMouseX * 0.25 * parallaxWeight;
      const camY = THREE.MathUtils.lerp(1.65, 2.2, eased);
      const camZ = THREE.MathUtils.lerp(9.5, 2.2, eased);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, THREE.MathUtils.lerp(2.0, 2.35, eased), -4.0);

      // Parting architectural doors & rising lintel
      const doorSlide = THREE.MathUtils.lerp(0.0, 7.6, eased);
      leftDoorGroup.position.x = -doorSlide;
      rightDoorGroup.position.x = doorSlide;
      lintel.position.y = THREE.MathUtils.lerp(6.0, 9.2, eased);

      // Warm TTZ yellow edge illumination peaks mid-transition
      goldAccentMat.emissiveIntensity = 0.45 + Math.sin(eased * Math.PI) * 1.25;

      // Cross-fade canvas out cleanly as doors clear the viewport (0.58 -> 0.72)
      const canvasAlpha = 1 - THREE.MathUtils.clamp((p - 0.58) / 0.14, 0, 1);
      host.style.opacity = String(canvasAlpha);

      if (canvasAlpha > 0.005) {
        renderer.render(scene, camera);
      }
    };

    function renderFrame() {
      rafId = null;
      if (!isInViewport) return;

      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0008) {
        currentProgress = targetProgress;
      } else {
        currentProgress += diff * 0.22;
      }

      smoothMouseX += (mouseX - smoothMouseX) * 0.08;

      applySceneState(currentProgress);

      const needsMoreFrames =
        Math.abs(targetProgress - currentProgress) >= 0.0008 ||
        Math.abs(mouseX - smoothMouseX) >= 0.005;

      if (needsMoreFrames && isInViewport) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    // Initial render at progress = 0
    applySceneState(0);

    // ── GSAP ScrollTrigger (single source of truth) ──
    const scrollTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        targetProgress = self.progress;
        scheduleFrame();
      },
    });
    ScrollTrigger.refresh();

    const handlePointerMove = (e) => {
      if (isMobile || currentProgress > 0.65) return;
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      scheduleFrame();
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applySceneState(currentProgress);
    };
    window.addEventListener('resize', handleResize);

    // Pause video & rendering when section is completely outside viewport
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInViewport = entry.isIntersecting;
          if (isInViewport) {
            const p = video.play();
            if (p !== undefined) p.catch(() => {});
            scheduleFrame();
          } else {
            video.pause();
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
          }
        });
      },
      { threshold: 0.01 }
    );
    observer.observe(section);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      scrollTrigger.kill();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);

      disposables.forEach((item) => {
        if (item && typeof item.dispose === 'function') item.dispose();
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [useFallback]);

  if (useFallback) {
    return <LadiesFloorVideo />;
  }

  return (
    <section
      id="ladies-floor-video"
      className="ladies-floor-3d"
      aria-label="Ladies Fitness Floor Architectural Experience"
      ref={sectionRef}
    >
      <div className="ladies-floor-3d__viewport">
        {/* Native full-screen Ladies' Floor video underneath (zero text/overlays) */}
        <div className="ladies-floor-3d__video-layer">
          <video
            ref={videoRef}
            className="ladies-floor-3d__video"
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

        {/* Transparent 3D architectural doorway layered on top */}
        <div className="ladies-floor-3d__canvas-host" ref={canvasHostRef} />
      </div>
    </section>
  );
};

export default LadiesFloor3D;
