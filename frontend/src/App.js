import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import './App.css';

// Navigation
import Header from './components/Header';

// Hero & 3D Ladies' Floor Experience (lazy-loaded with video fallback)
import Hero from './components/Hero';
import LadiesFloorVideo from './components/LadiesFloorVideo';
const LadiesFloor3D = lazy(() => import('./components/LadiesFloor3D'));

// 8-section structure (down from 12+)
import AboutStats    from './components/AboutStats';      // About + Stats merged
import Services      from './components/Services';        // Editorial numbered list
import LadiesOnly    from './components/LadiesOnly';      // Dedicated ladies section
import TeamSection   from './components/TeamSection';     // WhyTTZ + Trainers merged
import Membership    from './components/Membership';      // Pricing (compact)
import Gallery       from './components/Gallery';         // Editorial mosaic
import Conversion    from './components/Conversion';      // Testimonials + FinalCTA merged
import ContactFooter from './components/ContactFooter';   // Contact + Footer merged

// Floating action & scroll progress rail
import FloatingWhatsApp from './components/FloatingWhatsApp';
import ScrollProgressRail from './components/ScrollProgressRail';
const Chatbot = lazy(() => import('./components/Chatbot/Chatbot'));

// Brand entrance — shown once per page load on the main site
import Preloader from './components/Preloader';

// Admin & SEO Landing Pages
import Admin from './components/Admin';
import LadiesFloorPage from './pages/LadiesFloorPage';
import { SeoLandingPage, NotFoundPage } from './pages/SeoLandingPage';

/**
 * TTZ FITNESS — 8-section structure
 * Hero → AboutStats → Services → TeamSection
 * → Membership → Gallery → Conversion → ContactFooter
 */
const MainSite = () => (
  <div className="App">
    <Header />
    <main>
      <Hero />
      <Suspense fallback={<LadiesFloorVideo />}>
        <LadiesFloor3D />
      </Suspense>
      <AboutStats />
      <Services />
      <LadiesOnly />
      <TeamSection />
      <Membership />
      <Gallery />
      <Conversion />
    </main>
    <ContactFooter />
    <ScrollProgressRail />
    <FloatingWhatsApp />
  </div>
);

/**
 * Whether to show the brand entrance on this load.
 * - Skip on /admin (no preloader in the admin panel)
 */
function shouldShowPreloader() {
  const isAdmin = window.location.pathname.startsWith('/admin');
  if (isAdmin) return false;
  return true;
}

function App() {
  const [preloaderDone, setPreloaderDone] = useState(!shouldShowPreloader());

  const handlePreloaderComplete = () => {
    setPreloaderDone(true);
    // Initialize Lenis smooth scroll + wire GSAP ScrollTrigger
    // Deferred so React has rendered the full DOM first
    setTimeout(() => {
      import('./lib/scrollInit').then(({ initLenis }) => {
        initLenis();
        // Refresh all ScrollTrigger positions after Lenis init
        import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
          ScrollTrigger.refresh();
        });
      });
    }, 100);
  };

  // On admin route, init Lenis immediately (no preloader)
  useEffect(() => {
    const isAdmin = window.location.pathname.startsWith('/admin');
    if (isAdmin) {
      import('./lib/scrollInit').then(({ initLenis }) => initLenis());
    }
    return () => {
      import('./lib/scrollInit').then(({ destroyLenis }) => destroyLenis());
    };
  }, []);

  return (
    <SiteSettingsProvider>
      <Router>
        {/*
          The Preloader is a fixed overlay (z-index: 9999).
          The main site renders underneath immediately so that:
            1. API calls (hero settings, hero images) start right away
            2. The hero image begins loading in the background
            3. When the curtain lifts the hero is already fully rendered
        */}
        {!preloaderDone && (
          <Preloader onComplete={handlePreloaderComplete} />
        )}

        <Routes>
          <Route path="/"                     element={<MainSite />} />
          <Route path="/ladies-fitness-floor" element={<LadiesFloorPage />} />
          <Route path="/programs"             element={<SeoLandingPage pageKey="programs" />} />
          <Route path="/membership"           element={<SeoLandingPage pageKey="membership" />} />
          <Route path="/admin"                element={<Admin />} />
          <Route path="*"                     element={<NotFoundPage />} />
        </Routes>
        {!window.location.pathname.startsWith('/admin') && (
          <Suspense fallback={null}>
            <Chatbot />
          </Suspense>
        )}
      </Router>
    </SiteSettingsProvider>
  );
}

export default App;
