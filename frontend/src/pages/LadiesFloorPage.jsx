import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, MessageCircle, Pause, Phone, Play, RotateCcw } from 'lucide-react';
import Header from '../components/Header';
import ContactFooter from '../components/ContactFooter';
import FloatingWhatsApp from '../components/FloatingWhatsApp';
import { SiteSettingsContext } from '../context/SiteSettingsContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import usePageSEO from '../hooks/usePageSEO';
import './LadiesFloorPage.css';

const FLOOR_PILLARS = [
  {
    num: '01',
    title: 'Physically Separate Floor',
    body: 'A dedicated floor inside TTZ Fitness exclusively for women, separate from the main unisex training area.',
  },
  {
    num: '02',
    title: 'Dedicated Ladies’ Batches',
    body: 'Structured morning and evening batch availability tailored for women who prefer a focused workout schedule.',
  },
  {
    num: '03',
    title: 'Certified Coaching Support',
    body: 'Guidance from certified coaches, including co-founder Mrs. Archana Birajdar, covering weight training and nutrition.',
  },
  {
    num: '04',
    title: 'Beginner-Friendly Progression',
    body: 'Designed to help first-time gym-goers and experienced lifters build strength, stamina, and consistency.',
  },
];

const LadiesFloorPage = () => {
  const settings = useContext(SiteSettingsContext);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);

  usePageSEO({
    title: "Ladies' Fitness Floor in Chhatrapati Sambhajinagar | TTZ Fitness",
    description:
      "Dedicated Ladies' Fitness Floor at TTZ Fitness, Satara Deolai Parisar, Chhatrapati Sambhajinagar (Aurangabad). Separate floor, dedicated ladies batches, and certified coaching.",
    canonicalPath: '/ladies-fitness-floor',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: "Ladies' Fitness Floor", path: '/ladies-fitness-floor' },
    ],
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Pause off-screen to preserve mobile battery & CPU
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const p = video.play();
            if (p !== undefined) {
              p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            }
          } else {
            video.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    "Hi TTZ Fitness! I'd like to know more about the Dedicated Ladies' Fitness Floor and batch timings."
  );

  return (
    <div className="App">
      <Header />
      <main className="lfp">

        {/* 1. Editorial Introduction */}
        <section className="lfp__intro">
          <div className="lfp__container">
            <Link to="/" className="lfp__back">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Homepage</span>
            </Link>

            <div className="lfp__eyebrow">
              <span className="lfp__eyebrow-line" aria-hidden="true" />
              <span>Floor 02 · Chhatrapati Sambhajinagar</span>
            </div>

            <h1 className="lfp__title">
              Ladies&apos; Fitness Floor
              <span className="lfp__title-accent">in Chhatrapati Sambhajinagar</span>
            </h1>

            <p className="lfp__lead">
              Within TTZ Fitness – The Transformation Zone at Satara Deolai Parisar, Floor 02 is dedicated exclusively to women—combining privacy, real strength &amp; cardio equipment, and guided coaching.
            </p>
          </div>
        </section>

        {/* 2. Signature POV Video Stage (Zero text/buttons over the footage) */}
        <section className="lfp__video-section" aria-label="Ladies' Fitness Floor POV Walkthrough">
          <div className="lfp__container">
            <div className="lfp__video-frame">
              <video
                ref={videoRef}
                className="lfp__video"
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

            {/* Clean external controls bar below video — never overlapping footage */}
            <div className="lfp__video-bar">
              <span className="lfp__video-label">Floor 02 · First-Person Walkthrough</span>
              <div className="lfp__video-controls">
                <button
                  type="button"
                  className="lfp__ctrl-btn"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause walkthrough video' : 'Play walkthrough video'}
                >
                  {isPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  className="lfp__ctrl-btn"
                  onClick={handleReplay}
                  aria-label="Replay walkthrough video"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Floor Experience & Atmosphere (Genuine TTZ Photography) */}
        <section className="lfp__atmosphere">
          <div className="lfp__container">
            <div className="lfp__atmo-grid">
              <div className="lfp__atmo-copy">
                <span className="section-eyebrow">The Environment</span>
                <h2 className="lfp__section-title">Designed for Comfort, Built for Strength.</h2>
                <p className="lfp__body">
                  Many women searching for a ladies gym in Chhatrapati Sambhajinagar (Aurangabad) want proper resistance machines, free weights, and cardio equipment without feeling rushed or crowded.
                </p>
                <p className="lfp__body">
                  Floor 02 gives women their own dedicated training space inside TTZ Fitness—ideal for weight loss, strength training, toning, and long-term consistency.
                </p>
              </div>
              <div className="lfp__atmo-media">
                <img
                  src="/images/gym4.webp"
                  alt="Cardio and strength training zone at TTZ Fitness"
                  className="lfp__atmo-img"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Architectural 4-Pillar Offerings */}
        <section className="lfp__pillars-section">
          <div className="lfp__container">
            <div className="lfp__pillars">
              {FLOOR_PILLARS.map((item) => (
                <article key={item.num} className="lfp__pillar">
                  <span className="lfp__pillar-num">{item.num}</span>
                  <h3 className="lfp__pillar-title">{item.title}</h3>
                  <p className="lfp__pillar-body">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Visit, Timings & Enquiry */}
        <section className="lfp__visit">
          <div className="lfp__container">
            <div className="lfp__visit-box">
              <div className="lfp__visit-info">
                <span className="section-eyebrow">Visit Floor 02</span>
                <h2 className="lfp__section-title">Experience the Ladies&apos; Floor in Person</h2>
                <div className="lfp__meta">
                  <div className="lfp__meta-row">
                    <Clock size={16} className="lfp__meta-icon" aria-hidden="true" />
                    <span>{settings?.timingMorning} · {settings?.timingEvening} (Open Daily)</span>
                  </div>
                  <div className="lfp__meta-row">
                    <MapPin size={16} className="lfp__meta-icon" aria-hidden="true" />
                    <span>{settings?.locationName}</span>
                  </div>
                </div>
              </div>

              <div className="lfp__visit-actions">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  Enquire on WhatsApp
                </a>
                <a href={`tel:${settings?.phoneMain}`} className="btn-secondary">
                  <Phone size={15} aria-hidden="true" />
                  Call {settings?.phoneMain}
                </a>
                <a
                  href={settings?.locationMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <MapPin size={15} aria-hidden="true" />
                  Get Directions
                </a>
              </div>
            </div>

            <nav className="lfp__related" aria-label="Explore TTZ Fitness">
              <Link to="/">Homepage Experience</Link>
              <Link to="/programs">Training Programs</Link>
              <Link to="/membership">Membership Plans</Link>
            </nav>
          </div>
        </section>

      </main>
      <ContactFooter />
      <FloatingWhatsApp />
    </div>
  );
};

export default LadiesFloorPage;

