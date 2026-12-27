import React, { useState, useEffect, useRef, useContext, useCallback } from 'react';
import axios from 'axios';
import { MessageCircle, RotateCcw, Trash2, X } from 'lucide-react';
import { SiteSettingsContext } from '../../context/SiteSettingsContext';
import { DEFAULT_CHATBOT_CONFIG, INITIAL_QUICK_REPLIES } from '../../data/chatbotKnowledge';
import { generateChatbotResponse } from '../../utils/chatbotEngine';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import ChatbotLauncher3D from './ChatbotLauncher3D';
import ChatMessage from './ChatMessage';
import QuickReplies from './QuickReplies';
import ChatInput from './ChatInput';
import './Chatbot.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || `http://${window.location.hostname}:8001`;
const STORAGE_KEY_MSGS = 'ttz_chatbot_history_v1';
const STORAGE_KEY_OPEN = 'ttz_chatbot_open_v1';
const STORAGE_KEY_INTRO_DISMISSED = 'evolt_intro_dismissed_v1';
const MAX_HISTORY = 40;

function trackEvent(eventName) {
  try {
    if (typeof window !== 'undefined' && window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture(eventName);
    }
  } catch {
    // Analytics is optional; never block chatbot
  }
}

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable in private browsing
  }
}

function safeRemoveStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

const Chatbot = () => {
  const ctx = useContext(SiteSettingsContext) || {};
  const siteSettings = ctx.siteSettings || ctx;
  const membershipPlans = ctx.membershipPlans;
  const botConfig = { ...DEFAULT_CHATBOT_CONFIG, ...(ctx.chatbotConfig || {}) };

  const createWelcomeMessage = useCallback(
    () => ({
      id: `bot-welcome-${Date.now()}`,
      sender: 'bot',
      text: botConfig.welcomeMessage,
      actions: [],
    }),
    [botConfig.welcomeMessage]
  );

  const [isOpen, setIsOpen] = useState(() => safeGetStorage(STORAGE_KEY_OPEN) === 'true');
  const [hasUnread, setHasUnread] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [messages, setMessages] = useState(() => {
    if (botConfig.historyEnabled) {
      const saved = safeGetStorage(STORAGE_KEY_MSGS);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch {
          // Fall through to welcome
        }
      }
    }
    return [createWelcomeMessage()];
  });
  const [quickReplies, setQuickReplies] = useState(INITIAL_QUICK_REPLIES);

  // Optional consent-based lead capture state
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    preferredContact: 'WhatsApp',
    consent: false,
  });
  const [leadError, setLeadError] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Persist open state & conversation history (without storing lead PII)
  useEffect(() => {
    safeSetStorage(STORAGE_KEY_OPEN, String(isOpen));
  }, [isOpen]);

  useEffect(() => {
    if (!botConfig.historyEnabled) {
      safeRemoveStorage(STORAGE_KEY_MSGS);
      return;
    }
    const trimmed = messages.slice(-MAX_HISTORY);
    safeSetStorage(STORAGE_KEY_MSGS, JSON.stringify(trimmed));
  }, [messages, botConfig.historyEnabled]);

  // Keep welcome message synced if admin updates it and only welcome exists
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].sender === 'bot' && prev[0].id.startsWith('bot-welcome')) {
        return [{ ...prev[0], text: botConfig.welcomeMessage }];
      }
      return prev;
    });
  }, [botConfig.welcomeMessage]);

  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      setShowIntro(false);
      try { window.sessionStorage.setItem(STORAGE_KEY_INTRO_DISMISSED, '1'); } catch {}
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, showLeadForm]);

  // Subtle one-time intro label ("Meet EVOLTAI Assistant") after 2.4s
  useEffect(() => {
    if (isOpen) return;
    try {
      if (window.sessionStorage.getItem(STORAGE_KEY_INTRO_DISMISSED) === '1') return;
    } catch {}
    const showTimer = setTimeout(() => setShowIntro(true), 2400);
    return () => clearTimeout(showTimer);
  }, [isOpen]);

  const dismissIntro = () => {
    setShowIntro(false);
    try { window.sessionStorage.setItem(STORAGE_KEY_INTRO_DISMISSED, '1'); } catch {}
  };

  // Escape key closes chat window cleanly
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        trackEvent('chatbot_closed');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  if (botConfig.enabled === false) {
    return null;
  }

  const toggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      trackEvent(next ? 'chatbot_opened' : 'chatbot_closed');
      if (next) {
        setTimeout(() => inputRef.current?.focus(), 120);
      }
      return next;
    });
  };

  const handleClearOrNew = () => {
    safeRemoveStorage(STORAGE_KEY_MSGS);
    setShowLeadForm(false);
    setLeadError('');
    setMessages([createWelcomeMessage()]);
    setQuickReplies(INITIAL_QUICK_REPLIES);
  };

  const handleUserMessage = (text, isQuickReply = false) => {
    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
    };

    if (isQuickReply) trackEvent('chatbot_quick_reply_clicked');
    else trackEvent('chatbot_message_sent');

    if (text.toLowerCase() === 'yes, contact me') {
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: `bot-${Date.now() + 1}`,
          sender: 'bot',
          text: 'Please share your details below (with your consent) so our TTZ Fitness team can reach out, or connect directly on WhatsApp.',
          actions: [],
        },
      ]);
      setShowLeadForm(true);
      return;
    }

    const reply = generateChatbotResponse(text, {
      siteSettings,
      membershipPlans,
      chatbotConfig: botConfig,
    });

    if (reply.isUnknown) trackEvent('chatbot_unknown_query');
    if (reply.isMembershipInterest) trackEvent('chatbot_membership_interest');

    const botMsg = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      actions: reply.actions || [],
    };

    setMessages((prev) => [...prev, userMsg].slice(-MAX_HISTORY));
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, botMsg].slice(-MAX_HISTORY));
      setQuickReplies(reply.quickReplies || INITIAL_QUICK_REPLIES);
    }, 180);
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setLeadError('');

    const cleanName = leadForm.name.trim();
    const digits = leadForm.phone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setLeadError('Please enter your name.');
      return;
    }
    if (digits.length < 10 || digits.length > 13) {
      setLeadError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!leadForm.consent) {
      setLeadError('Please tick the consent box to share your details with TTZ Fitness staff.');
      return;
    }

    setLeadSubmitting(true);
    try {
      const resp = await axios.post(`${BACKEND_URL}/api/leads`, {
        name: cleanName,
        phone: digits,
        preferredContact: leadForm.preferredContact,
        interest: 'Membership Enquiry (Chatbot)',
        consent: true,
      });

      if (resp.data?.status === 'saved') {
        setShowLeadForm(false);
        setLeadForm({ name: '', phone: '', preferredContact: 'WhatsApp', consent: false });
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-lead-ok-${Date.now()}`,
            sender: 'bot',
            text: `Thank you! Your request has been received by our TTZ Fitness team. We will contact you via ${leadForm.preferredContact}.`,
            actions: [],
          },
        ]);
      }
    } catch {
      const waUrl = buildWhatsAppUrl(
        siteSettings.whatsappNumber,
        `Hello TTZ Fitness! My name is ${cleanName} (${digits}). Please contact me via ${leadForm.preferredContact} regarding gym membership.`
      );
      setLeadError('Direct server submission is unavailable right now. Please tap WhatsApp below to send your enquiry directly.');
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-lead-wa-${Date.now()}`,
          sender: 'bot',
          text: 'Our callback form could not reach the server right now. You can send your enquiry directly to our team on WhatsApp:',
          actions: [{ type: 'whatsapp', label: 'Send Enquiry on WhatsApp', url: waUrl }],
        },
      ]);
    } finally {
      setLeadSubmitting(false);
    }
  };

  const whatsappShortcutUrl = buildWhatsAppUrl(
    siteSettings.whatsappNumber,
    botConfig.whatsappDefaultMessage
  );

  return (
    <div className="ttz-bot-root">
      {isOpen && (
        <section
          id="ttz-chatbot-dialog"
          className="ttz-bot-window"
          role="dialog"
          aria-label={botConfig.assistantName}
        >
          {/* Header */}
          <header className="ttz-bot-header">
            <div className="ttz-bot-header__brand">
              <img
                src="/images/evoltai-assistant.png"
                alt="EVOLTAI AI Assistant"
                className="ttz-bot-header__logo"
              />
              <div>
                <div className="ttz-bot-header__name">
                  EVOLTAI <span className="evolt-badge">AI Assistant</span>
                </div>
                <div className="ttz-bot-header__status">
                  <span className="ttz-bot-header__dot" aria-hidden="true" />
                  <span>Online · {botConfig.assistantName}</span>
                </div>
              </div>
            </div>
            <div className="ttz-bot-header__controls">
              <button
                type="button"
                className="ttz-bot-header__btn"
                onClick={handleClearOrNew}
                title="New conversation"
                aria-label="New conversation"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ttz-bot-header__btn"
                onClick={handleClearOrNew}
                title="Clear chat"
                aria-label="Clear chat"
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ttz-bot-header__btn"
                onClick={toggleOpen}
                title="Close chat"
                aria-label="Close chat"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="ttz-bot-messages" data-lenis-prevent>
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onTriggerLead={() => setShowLeadForm(true)}
                onWhatsAppClick={() => trackEvent('chatbot_whatsapp_clicked')}
              />
            ))}

            {isTyping && (
              <div className="ttz-bot-msg ttz-bot-msg--bot" aria-live="polite" aria-label="EVOLTAI is typing">
                <div className="ttz-bot-msg__bubble evolt-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}

            {showLeadForm && (
              <form className="ttz-bot-lead" onSubmit={handleLeadSubmit}>
                <div className="ttz-bot-lead__title">Request a Callback</div>
                <p className="ttz-bot-lead__note">
                  Your name and phone number will be shared only with TTZ Fitness staff to respond to your enquiry.
                </p>
                <input
                  type="text"
                  className="ttz-bot-lead__input"
                  placeholder="Your name"
                  value={leadForm.name}
                  onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                  maxLength={80}
                />
                <input
                  type="tel"
                  className="ttz-bot-lead__input"
                  placeholder="10-digit mobile number"
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  maxLength={15}
                />
                <select
                  className="ttz-bot-lead__input"
                  value={leadForm.preferredContact}
                  onChange={(e) => setLeadForm({ ...leadForm, preferredContact: e.target.value })}
                  aria-label="Preferred contact method"
                >
                  <option value="WhatsApp">Prefer WhatsApp</option>
                  <option value="Phone Call">Prefer Phone Call</option>
                </select>
                <label className="ttz-bot-lead__consent">
                  <input
                    type="checkbox"
                    checked={leadForm.consent}
                    onChange={(e) => setLeadForm({ ...leadForm, consent: e.target.checked })}
                  />
                  <span>I consent to TTZ Fitness contacting me regarding membership.</span>
                </label>
                {leadError && <div className="ttz-bot-lead__error">{leadError}</div>}
                <div className="ttz-bot-lead__btns">
                  <button type="submit" className="ttz-bot-lead__submit" disabled={leadSubmitting}>
                    {leadSubmitting ? 'Sending...' : 'Submit'}
                  </button>
                  <button
                    type="button"
                    className="ttz-bot-lead__cancel"
                    onClick={() => setShowLeadForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {botConfig.quickRepliesEnabled !== false && (
            <QuickReplies
              items={quickReplies}
              onSelect={(label) => handleUserMessage(label, true)}
            />
          )}

          {/* Footer Input + WhatsApp Shortcut */}
          <footer className="ttz-bot-footer">
            <ChatInput onSend={(txt) => handleUserMessage(txt, false)} inputRef={inputRef} />
            {botConfig.whatsappHandoffEnabled !== false && (
              <div className="ttz-bot-footer__bar">
                <a
                  href={whatsappShortcutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ttz-bot-footer__wa"
                  onClick={() => trackEvent('chatbot_whatsapp_clicked')}
                >
                  <MessageCircle size={13} aria-hidden="true" />
                  <span>Chat directly on WhatsApp</span>
                </a>
              </div>
            )}
          </footer>
        </section>
      )}

      {!isOpen && showIntro && (
        <div className="evolt-intro" role="status">
          <button type="button" className="evolt-intro__text" onClick={toggleOpen}>
            Meet EVOLTAI Assistant
          </button>
          <button
            type="button"
            className="evolt-intro__close"
            onClick={dismissIntro}
            aria-label="Dismiss assistant tip"
          >
            <X size={12} aria-hidden="true" />
          </button>
        </div>
      )}

      <ChatbotLauncher3D
        isOpen={isOpen}
        onToggle={toggleOpen}
        hasUnread={hasUnread}
      />
    </div>
  );
};

export default Chatbot;

