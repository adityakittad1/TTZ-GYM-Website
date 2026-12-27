import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, MapPin, MessageCircle, Phone } from 'lucide-react';
import Header from '../components/Header';
import ContactFooter from '../components/ContactFooter';
import FloatingWhatsApp from '../components/FloatingWhatsApp';
import { SiteSettingsContext } from '../context/SiteSettingsContext';
import usePageSEO from '../hooks/usePageSEO';
import './SeoLandingPage.css';

const PAGE_CONFIG = {
  ladies: {
    title: "Ladies' Fitness Floor in Chhatrapati Sambhajinagar | TTZ Fitness",
    description:
      "Dedicated Ladies' Fitness Floor at TTZ Fitness, Satara Deolai Parisar, Chhatrapati Sambhajinagar (Aurangabad). Separate floor, dedicated ladies batches, and certified coaching.",
    canonicalPath: '/ladies-fitness-floor',
    eyebrow: 'Dedicated Women’s Zone · Floor 02',
    h1: "Ladies' Fitness Floor in Chhatrapati Sambhajinagar",
    lead:
      'TTZ Fitness – The Transformation Zone offers a separate, dedicated Ladies’ Fitness Floor at Satara Deolai Parisar (near Beed Bypass & Ayappa Temple), designed for comfort, privacy, and structured strength and conditioning.',
    highlights: [
      'Separate dedicated ladies’ fitness floor within TTZ Fitness',
      'Dedicated ladies-only training batches',
      'Guidance from certified coaches including co-founder Mrs. Archana Birajdar',
      'Supportive environment for beginners, weight loss, toning, and strength training',
    ],
    sections: [
      {
        heading: 'Why Choose a Separate Ladies’ Floor in Aurangabad / Sambhajinagar',
        body:
          'Many women looking for a ladies gym in Chhatrapati Sambhajinagar (Aurangabad) want proper strength equipment without feeling crowded. Our dedicated floor gives women full access to guided weight training, cardio, and nutrition support in a focused setting.',
      },
      {
        heading: 'Convenient Access from Satara Parisar, Deolai & Beed Bypass',
        body:
          'Located at Plot No 11, Gut No 142, near Ayappa Temple, Beedpass, Satara Deolai Parisar, TTZ Fitness is easily accessible for women across Satara Parisar, High Court Colony, Deolai, and Beed Bypass.',
      },
    ],
    whatsappText:
      "Hi TTZ Fitness! I'd like to know more about the Dedicated Ladies' Fitness Floor and batch timings.",
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: "Ladies' Fitness Floor", path: '/ladies-fitness-floor' },
    ],
  },
  programs: {
    title: 'Training Programs & Nutrition Coaching | TTZ Fitness Sambhajinagar',
    description:
      'Weight training, personal training, fat loss, muscle building, nutrition plans, cardio, yoga, and Zumba at TTZ Fitness in Chhatrapati Sambhajinagar (Aurangabad).',
    canonicalPath: '/programs',
    eyebrow: 'Unisex Training & Coaching',
    h1: 'Gym & Fitness Programs in Chhatrapati Sambhajinagar',
    lead:
      'Whether you are starting as a beginner or training for strength and physique goals, TTZ Fitness provides structured coaching across both our Unisex Floor and Dedicated Ladies’ Floor.',
    highlights: [
      'Weight Training & Muscle Building protocols',
      'Fat Loss & Weight Gain programs with nutrition guidance',
      'One-on-One Personal Training with certified coaches',
      'Cardio, Yoga, Zumba, Aerobics & Meditation',
    ],
    sections: [
      {
        heading: 'Structured Strength & Conditioning',
        body:
          'Our coaches guide members through progressive weight training, functional conditioning, and cardio routines tailored to individual fitness levels.',
      },
      {
        heading: 'Practical Nutrition Guidance',
        body:
          'Every transformation combines training with sustainable nutrition coaching led by co-founders Mrs. Archana Birajdar and Mr. Vilas Birajdar.',
      },
    ],
    whatsappText:
      "Hi TTZ Fitness! I'd like to enquire about your training programs and personal coaching.",
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Training Programs', path: '/programs' },
    ],
  },
  membership: {
    title: 'Gym Membership Plans & Timings | TTZ Fitness Sambhajinagar',
    description:
      'Explore 1, 3, 6, and 12-month gym membership plans starting at ₹999 at TTZ Fitness, Satara Deolai Parisar, Chhatrapati Sambhajinagar. Open daily 5–10 AM & 5–10 PM.',
    canonicalPath: '/membership',
    eyebrow: 'Plans & Timings',
    h1: 'TTZ Fitness Membership Plans in Chhatrapati Sambhajinagar',
    lead:
      'Transparent membership options for both our Unisex Gym Floor and Ladies’ Fitness Floor, with full equipment access, group classes, nutrition guidance, and locker facilities.',
    highlights: [
      '1 Month: ₹999',
      '3 Months: ₹2,499 (+ 1 Month Free)',
      '6 Months: ₹4,499 (+ 2 Months Free · Best Value)',
      '12 Months: ₹7,999 (+ 3 Months Free)',
    ],
    sections: [
      {
        heading: 'Daily Gym Timings',
        body:
          'Morning: 5:00 AM – 10:00 AM · Evening: 5:00 PM – 10:00 PM (7 days a week).',
      },
      {
        heading: 'Visit TTZ Fitness for a Free Trial',
        body:
          'Visit us at Plot No 11, Gut No 142, near Ayappa Temple, Beedpass, Satara Deolai Parisar, Chhatrapati Sambhajinagar, Maharashtra 431009, or message us on WhatsApp to schedule your trial session.',
      },
    ],
    whatsappText:
      "Hi TTZ Fitness! I'd like to book a free trial and learn about membership plans.",
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Membership Plans', path: '/membership' },
    ],
  },
};

export const SeoLandingPage = ({ pageKey }) => {
  const settings = useContext(SiteSettingsContext);
  const cfg = PAGE_CONFIG[pageKey];

  const liveHighlights =
    pageKey === 'membership' && Array.isArray(settings?.membershipPlans) && settings.membershipPlans.length > 0
      ? settings.membershipPlans
          .filter((p) => p.enabled !== false)
          .map((p) => `${p.duration}: ${p.price}${p.bonus ? ` (+ ${p.bonus})` : ''}${p.popular ? ' · Best Value' : ''}`)
      : cfg.highlights;

  usePageSEO({
    title: cfg.title,
    description: cfg.description,
    canonicalPath: cfg.canonicalPath,
    breadcrumbs: cfg.breadcrumbs,
  });

  return (
    <div className="App">
      <Header />
      <main className="seo-page">
        <div className="seo-page__container">
          <Link to="/" className="seo-page__back">
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>

          <span className="section-eyebrow">{cfg.eyebrow}</span>
          <h1 className="seo-page__title">{cfg.h1}</h1>
          <p className="seo-page__lead">{cfg.lead}</p>

          <ul className="seo-page__highlights">
            {liveHighlights.map((item) => (
              <li key={item} className="seo-page__highlight">
                <Check size={15} className="seo-page__check" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="seo-page__grid">
            {cfg.sections.map((sec) => (
              <article key={sec.heading} className="seo-page__card">
                <h2 className="seo-page__card-title">{sec.heading}</h2>
                <p className="seo-page__card-body">{sec.body}</p>
              </article>
            ))}
          </div>

          <div className="seo-page__actions">
            <a
              href={`https://wa.me/${settings?.whatsappNumber}?text=${encodeURIComponent(cfg.whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <MessageCircle size={16} />
              Enquire on WhatsApp
            </a>
            <a href={`tel:${settings?.phoneMain}`} className="btn-secondary">
              <Phone size={15} />
              Call {settings?.phoneMain}
            </a>
            <a
              href={settings?.locationMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              <MapPin size={15} />
              Directions
            </a>
          </div>

          <nav className="seo-page__related" aria-label="Explore TTZ Fitness">
            <Link to="/ladies-fitness-floor">Ladies&apos; Fitness Floor</Link>
            <Link to="/programs">Training Programs</Link>
            <Link to="/membership">Membership Plans</Link>
            <Link to="/">Full Homepage Experience</Link>
          </nav>
        </div>
      </main>
      <ContactFooter />
      <FloatingWhatsApp />
    </div>
  );
};

export const NotFoundPage = () => {
  usePageSEO({
    title: 'Page Not Found | TTZ Fitness',
    description: 'The requested page could not be found on TTZ Fitness.',
    canonicalPath: '/404',
  });

  return (
    <div className="App">
      <Header />
      <main className="seo-page seo-page--center">
        <div className="seo-page__container">
          <span className="section-eyebrow">404 · Not Found</span>
          <h1 className="seo-page__title">Page Not Found</h1>
          <p className="seo-page__lead">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="seo-page__actions">
            <Link to="/" className="btn-primary">
              Return to Homepage
            </Link>
            <Link to="/ladies-fitness-floor" className="btn-secondary">
              Explore Ladies&apos; Floor
            </Link>
          </div>
        </div>
      </main>
      <ContactFooter />
      <FloatingWhatsApp />
    </div>
  );
};

