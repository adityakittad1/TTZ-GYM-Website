import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import useGSAPReveal from '../hooks/useGSAPReveal';
import { SiteSettingsContext } from '../context/SiteSettingsContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import './LadiesOnly.css';

const PILLARS = [
  {
    num: '01',
    title: 'Separate Ladies’ Floor',
    desc: 'A physically dedicated floor inside TTZ Fitness reserved exclusively for women.',
  },
  {
    num: '02',
    title: 'Dedicated Ladies’ Batches',
    desc: 'Structured training slots designed for comfort, privacy, and focus.',
  },
  {
    num: '03',
    title: 'Professional Guidance',
    desc: 'Supportive coaching for beginners and experienced members alike.',
  },
  {
    num: '04',
    title: 'Complete Training Environment',
    desc: 'Strength, conditioning, and nutrition guidance under one roof.',
  },
];

/**
 * LadiesOnly — Editorial architectural showcase on the homepage.
 * Uses sharp hairline dividers, numbered pillars, and real TTZ photography.
 */
const LadiesOnly = () => {
  const ref = useGSAPReveal();
  const settings = useContext(SiteSettingsContext);
  const whatsappUrl = buildWhatsAppUrl(
    settings?.whatsappNumber,
    "Hi TTZ Gym, I'm interested in the Ladies-Only Fitness batches and would like to know more about the dedicated ladies section and available timings."
  );

  return (
    <section id="ladies-only" className="ladies-only" ref={ref}>
      <div className="ladies-only__container">

        {/* Editorial Top Header */}
        <div className="ladies-only__top">
          <div className="ladies-only__header-left" data-reveal-left>
            <div className="ladies-only__eyebrow">
              <span className="ladies-only__eyebrow-line" aria-hidden="true" />
              <span>Floor 02 · Women&apos;s Zone</span>
            </div>
            <h2 className="ladies-only__title">
              LADIES-ONLY
              <span className="ladies-only__accent">FITNESS FLOOR</span>
            </h2>
          </div>

          <div className="ladies-only__header-right" data-reveal-right>
            <p className="ladies-only__desc">
              A comfortable, focused training environment designed exclusively for women in Chhatrapati Sambhajinagar (Aurangabad) at our Satara Deolai Parisar studio.
            </p>
            <div className="ladies-only__actions">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary ladies-only__btn"
              >
                <MessageCircle size={16} aria-hidden="true" />
                ENQUIRE ON WHATSAPP
              </a>
              <Link to="/ladies-fitness-floor" className="btn-secondary">
                <span>EXPLORE FLOOR 02</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Wide Cinematic Facility Frame */}
        <div className="ladies-only__media-frame" data-reveal-clip>
          <img
            src="/images/gym3.webp"
            alt="TTZ Fitness dedicated training floor and equipment"
            className="ladies-only__image"
            data-parallax-img
            loading="lazy"
            decoding="async"
          />
        </div>

        {/* 4-Pillar Architectural Hairline Strip */}
        <div className="ladies-only__pillars" data-stagger-parent>
          {PILLARS.map((p) => (
            <div key={p.num} className="ladies-only__pillar" data-stagger-child>
              <span className="ladies-only__pillar-num">{p.num}</span>
              <h3 className="ladies-only__pillar-title">{p.title}</h3>
              <p className="ladies-only__pillar-desc">{p.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default LadiesOnly;
