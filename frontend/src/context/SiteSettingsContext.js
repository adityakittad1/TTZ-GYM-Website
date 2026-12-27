import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { DEFAULT_MEMBERSHIP_PLANS, DEFAULT_CHATBOT_CONFIG } from '../data/chatbotKnowledge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || `http://${window.location.hostname}:8001`;

export const SiteSettingsContext = createContext(null);

const DEFAULT_SITE_SETTINGS = {
  phoneMain: '9028468563',
  phoneAlt: '8668891406',
  whatsappNumber: '919028468563',
  instagramUrl: 'https://www.instagram.com/ttz_fitness_24/',
  locationName:
    'Plot No 11, Gut No 142, near Ayappa Temple, Beedpass, Satara Deolai Parisar, Chhatrapati Sambhajinagar, Maharashtra 431009',
  locationMapUrl: 'https://maps.app.goo.gl/DY5aPzJaSD6x7QKH9',
  timingMorning: 'Morning: 5:00 – 10:00 AM',
  timingEvening: 'Evening: 5:00 – 10:00 PM',
};

export const SiteSettingsProvider = ({ children }) => {
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [membershipPlans, setMembershipPlans] = useState(DEFAULT_MEMBERSHIP_PLANS);
  const [chatbotConfig, setChatbotConfig] = useState(DEFAULT_CHATBOT_CONFIG);

  const refreshSiteData = useCallback(async () => {
    const [siteRes, plansRes, botRes] = await Promise.allSettled([
      axios.get(`${BACKEND_URL}/api/settings/site`),
      axios.get(`${BACKEND_URL}/api/membership-plans`),
      axios.get(`${BACKEND_URL}/api/chatbot/config`),
    ]);

    if (siteRes.status === 'fulfilled' && siteRes.value?.data) {
      setSiteSettings((prev) => ({ ...prev, ...siteRes.value.data }));
    }
    if (plansRes.status === 'fulfilled' && Array.isArray(plansRes.value?.data) && plansRes.value.data.length > 0) {
      setMembershipPlans(plansRes.value.data);
    }
    if (botRes.status === 'fulfilled' && botRes.value?.data) {
      setChatbotConfig((prev) => ({ ...prev, ...botRes.value.data }));
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteSettingsContext.Provider
      value={{
        ...siteSettings,
        siteSettings,
        membershipPlans,
        chatbotConfig,
        refreshSiteData,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
};
