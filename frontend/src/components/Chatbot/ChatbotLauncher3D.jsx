import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function canUseWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/**
 * ChatbotLauncher3D — True Three.js 3D Floating EVOLTAI Assistant Launcher
 *
 * Renders the transparent-alpha EVOLTAI artwork (/images/evoltai-assistant.png)
 * in a tight-framed Three.js scene (zero background box, zero cropping) with:
 * - Gentle idle vertical float & restrained 3D breathing tilt
 * - Desktop hover elevation, cursor-tracked perspective tilt, and soft rim light
 * - Automatic pause when hidden/off-screen & static PNG fallback for reduced motion / no WebGL
 */
const ChatbotLauncher3D = ({ isOpen, onToggle, hasUnread }) => {
  const [useStatic, setUseStatic] = useState(() => {
    if (typeof window === 'undefined') return true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduced || !canUseWebGL();
  });

  const hostRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (useStatic || isOpen) return;

    const host = hostRef.current;
    const btn = btnRef.current;
    if (!host || !btn) return;

    const isTouch = !window.matchMedia('(pointer: fine)').matches;
    const w = host.clientWidth || 132;
    const h = host.clientHeight || 88;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseStatic(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 20);
    // Tight camera distance so the 1536x1024 artwork fills the launcher cleanly
    camera.position.set(0, 0, 2.95);

    const ambient = new THREE.AmbientLight(0xffffff, 0.96);
    scene.add(ambient);

    const rimLight = new THREE.PointLight(0x2e8bff, 0.35, 8);
    rimLight.position.set(1.0, 0.7, 2.2);
    scene.add(rimLight);

    const disposables = [];
    const loader = new THREE.TextureLoader();

    // Exact 1.5:1 aspect ratio matching 1536x1024
    const planeW = 2.25;
    const planeH = 1.5;

    const artworkGeo = new THREE.PlaneGeometry(planeW, planeH);
    disposables.push(artworkGeo);

    const artworkMat = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.02,
      roughness: 0.36,
      metalness: 0.1,
    });
    disposables.push(artworkMat);

    const group = new THREE.Group();
    const artworkMesh = new THREE.Mesh(artworkGeo, artworkMat);
    group.add(artworkMesh);
    scene.add(group);

    let textureLoaded = false;
    loader.load(
      '/images/evoltai-assistant.png',
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        disposables.push(tex);
        artworkMat.map = tex;
        artworkMat.needsUpdate = true;
        textureLoaded = true;
      },
      undefined,
      () => setUseStatic(true)
    );

    let hovered = false;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;
    let smoothHover = 0;
    let isVisible = true;
    let rafId = null;
    const clock = new THREE.Clock();

    const onEnter = () => {
      if (!isTouch) hovered = true;
    };
    const onLeave = () => {
      hovered = false;
      pointerX = 0;
      pointerY = 0;
    };
    const onMove = (e) => {
      if (isTouch) return;
      const rect = btn.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    btn.addEventListener('pointerenter', onEnter);
    btn.addEventListener('pointerleave', onLeave);
    btn.addEventListener('pointermove', onMove, { passive: true });

    const onVisChange = () => {
      isVisible = !document.hidden;
      if (isVisible && !rafId) rafId = requestAnimationFrame(animate);
    };
    document.addEventListener('visibilitychange', onVisChange);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting && !document.hidden;
        if (isVisible && !rafId) rafId = requestAnimationFrame(animate);
      },
      { threshold: 0.05 }
    );
    observer.observe(btn);

    function animate() {
      rafId = null;
      if (!isVisible) return;

      if (textureLoaded) {
        const t = clock.getElapsedTime();
        smoothHover += ((hovered ? 1 : 0) - smoothHover) * 0.1;
        smoothX += (pointerX - smoothX) * 0.1;
        smoothY += (pointerY - smoothY) * 0.1;

        const idleY = Math.sin(t * 1.5) * 0.04;
        const idleRotY = Math.sin(t * 0.85) * 0.065;
        const idleRotX = Math.cos(t * 1.05) * 0.03;

        group.position.y = idleY + smoothHover * 0.045;
        group.rotation.y = idleRotY + smoothX * 0.22 * smoothHover;
        group.rotation.x = idleRotX - smoothY * 0.16 * smoothHover;
        const s = 1 + smoothHover * 0.06;
        group.scale.set(s, s, s);

        rimLight.position.x = 1.0 + smoothX * 1.2;
        rimLight.position.y = 0.7 - smoothY * 1.0;
        rimLight.intensity = 0.35 + smoothHover * 0.75;

        renderer.render(scene, camera);
      }

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      btn.removeEventListener('pointerenter', onEnter);
      btn.removeEventListener('pointerleave', onLeave);
      btn.removeEventListener('pointermove', onMove);

      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [useStatic, isOpen]);

  return (
    <button
      ref={btnRef}
      type="button"
      className={`evolt-launcher ${isOpen ? 'evolt-launcher--open' : ''}`}
      onClick={onToggle}
      aria-label={isOpen ? 'Close EVOLTAI AI Assistant' : 'Open EVOLTAI AI Assistant'}
      aria-expanded={isOpen}
      aria-controls="ttz-chatbot-dialog"
    >
      {useStatic ? (
        <img
          src="/images/evoltai-assistant.png"
          alt="EVOLTAI AI Assistant"
          className="evolt-launcher__img"
        />
      ) : (
        <div className="evolt-launcher__canvas" ref={hostRef} aria-hidden="true" />
      )}
      {!isOpen && hasUnread && (
        <span className="evolt-launcher__badge" aria-hidden="true" />
      )}
    </button>
  );
};

export default ChatbotLauncher3D;
