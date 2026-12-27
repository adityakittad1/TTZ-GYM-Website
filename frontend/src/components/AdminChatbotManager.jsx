import React, { useState, useEffect, useCallback, useContext } from 'react';
import axios from 'axios';
import { SiteSettingsContext } from '../context/SiteSettingsContext';
import { DEFAULT_CHATBOT_CONFIG } from '../data/chatbotKnowledge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || `http://${window.location.hostname}:8001`;

const AdminChatbotManager = ({ token, onNotify, onError }) => {
  const siteCtx = useContext(SiteSettingsContext);
  const [config, setConfig] = useState(DEFAULT_CHATBOT_CONFIG);
  const [savedConfig, setSavedConfig] = useState(DEFAULT_CHATBOT_CONFIG);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await axios.get(`${BACKEND_URL}/api/admin/chatbot/config`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resp.data) {
        setConfig(resp.data);
        setSavedConfig(resp.data);
      }
    } catch {
      setConfig(DEFAULT_CHATBOT_CONFIG);
      setSavedConfig(DEFAULT_CHATBOT_CONFIG);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) loadConfig();
  }, [token, loadConfig]);

  const handleAddFaq = () => {
    const newFaq = {
      id: `faq-${Date.now()}`,
      category: 'Custom',
      question: 'New FAQ Question',
      keywords: ['keyword1', 'keyword2'],
      answer: 'Answer goes here.',
      enabled: true,
    };
    setConfig((prev) => ({ ...prev, faqs: [...(prev.faqs || []), newFaq] }));
  };

  const updateFaq = (index, field, value) => {
    setConfig((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f, i) => (i === index ? { ...f, [field]: value } : f)),
    }));
  };

  const deleteFaq = (index) => {
    if (!window.confirm('Delete this FAQ entry?')) return;
    setConfig((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    if (!config.assistantName?.trim()) {
      onError('Assistant name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const resp = await axios.put(`${BACKEND_URL}/api/admin/chatbot/config`, config, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConfig(resp.data);
      setSavedConfig(resp.data);
      await siteCtx?.refreshSiteData?.();
      onNotify('Chatbot knowledge base & settings saved!');
    } catch (err) {
      onError(err.response?.data?.detail || 'Failed to save chatbot settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset chatbot configuration to verified defaults?')) return;
    setSaving(true);
    try {
      const resp = await axios.post(`${BACKEND_URL}/api/admin/chatbot/reset`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConfig(resp.data);
      setSavedConfig(resp.data);
      await siteCtx?.refreshSiteData?.();
      onNotify('Chatbot configuration reset to defaults.');
    } catch {
      onError('Failed to reset chatbot configuration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin__settings-card" style={{ marginBottom: '2rem' }}>
      <div className="admin-subhead">
        <div>
          <h2 className="admin__settings-title">Chatbot Knowledge Base &amp; Controls</h2>
          <p className="admin-subhead__note">
            Manage welcome message, responses, FAQs, WhatsApp handoff, and chatbot visibility.
          </p>
        </div>
        <div className="admin-subhead__actions">
          <button type="button" className="admin-btn" onClick={() => setShowPreview((v) => !v)}>
            {showPreview ? 'Hide Preview' : 'Preview'}
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={handleReset} disabled={saving}>
            Reset Defaults
          </button>
        </div>
      </div>

      {loading ? (
        <div className="admin__loading">Loading chatbot configuration…</div>
      ) : (
        <>
          <div className="admin-plan-controls" style={{ marginBottom: '1rem' }}>
            <label className="admin-check">
              <input type="checkbox" checked={config.enabled !== false} onChange={(e) => setConfig({ ...config, enabled: e.target.checked })} />
              <span>Enable Chatbot</span>
            </label>
            <label className="admin-check">
              <input type="checkbox" checked={config.quickRepliesEnabled !== false} onChange={(e) => setConfig({ ...config, quickRepliesEnabled: e.target.checked })} />
              <span>Quick Replies</span>
            </label>
            <label className="admin-check">
              <input type="checkbox" checked={config.whatsappHandoffEnabled !== false} onChange={(e) => setConfig({ ...config, whatsappHandoffEnabled: e.target.checked })} />
              <span>WhatsApp Handoff</span>
            </label>
            <label className="admin-check">
              <input type="checkbox" checked={config.historyEnabled !== false} onChange={(e) => setConfig({ ...config, historyEnabled: e.target.checked })} />
              <span>Save Chat History</span>
            </label>
          </div>

          <div className="admin__settings-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
            <div className="admin-field">
              <label className="admin-label">Assistant Display Name</label>
              <input className="admin-input" type="text" value={config.assistantName || ''} onChange={(e) => setConfig({ ...config, assistantName: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Default WhatsApp Message</label>
              <input className="admin-input" type="text" value={config.whatsappDefaultMessage || ''} onChange={(e) => setConfig({ ...config, whatsappDefaultMessage: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Welcome Message</label>
              <textarea className="admin-input" rows={3} value={config.welcomeMessage || ''} onChange={(e) => setConfig({ ...config, welcomeMessage: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Unknown Query Fallback</label>
              <textarea className="admin-input" rows={3} value={config.unknownFallbackMessage || ''} onChange={(e) => setConfig({ ...config, unknownFallbackMessage: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Ladies&apos; Fitness Floor Info</label>
              <textarea className="admin-input" rows={3} value={config.ladiesFloorInfo || ''} onChange={(e) => setConfig({ ...config, ladiesFloorInfo: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Unisex Gym Info</label>
              <textarea className="admin-input" rows={3} value={config.unisexGymInfo || ''} onChange={(e) => setConfig({ ...config, unisexGymInfo: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Facilities Info</label>
              <textarea className="admin-input" rows={3} value={config.facilitiesInfo || ''} onChange={(e) => setConfig({ ...config, facilitiesInfo: e.target.value })} />
            </div>
            <div className="admin-field">
              <label className="admin-label">Personal Training Info</label>
              <textarea className="admin-input" rows={3} value={config.personalTrainingInfo || ''} onChange={(e) => setConfig({ ...config, personalTrainingInfo: e.target.value })} />
            </div>
          </div>

          <div className="admin-subhead" style={{ marginTop: '1.25rem' }}>
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Custom FAQs ({(config.faqs || []).length})</h3>
            <button type="button" className="admin-btn" onClick={handleAddFaq}>+ Add FAQ</button>
          </div>

          <div className="admin-list">
            {(config.faqs || []).map((faq, idx) => (
              <div key={faq.id || idx} className="admin-plan-row">
                <div className="admin-plan-grid">
                  <div className="admin-field">
                    <label className="admin-label">Question</label>
                    <input className="admin-input" type="text" value={faq.question} onChange={(e) => updateFaq(idx, 'question', e.target.value)} />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Keywords (comma-separated)</label>
                    <input
                      className="admin-input"
                      type="text"
                      value={Array.isArray(faq.keywords) ? faq.keywords.join(', ') : ''}
                      onChange={(e) => updateFaq(idx, 'keywords', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                    />
                  </div>
                </div>
                <div className="admin-field" style={{ marginTop: '0.5rem' }}>
                  <label className="admin-label">Answer</label>
                  <textarea className="admin-input" rows={2} value={faq.answer} onChange={(e) => updateFaq(idx, 'answer', e.target.value)} />
                </div>
                <div className="admin-plan-controls">
                  <label className="admin-check">
                    <input type="checkbox" checked={faq.enabled !== false} onChange={(e) => updateFaq(idx, 'enabled', e.target.checked)} />
                    <span>Enabled</span>
                  </label>
                  <button type="button" className="admin-btn admin-btn--danger" onClick={() => deleteFaq(idx)}>Delete FAQ</button>
                </div>
              </div>
            ))}
          </div>

          {showPreview && (
            <div className="admin-preview">
              <div className="admin-preview__title">Chatbot Preview — {config.assistantName}</div>
              <div className="admin-preview__bubble">{config.welcomeMessage}</div>
            </div>
          )}

          <div className="admin-footer-actions">
            <button type="button" className="admin-btn admin-btn--primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Chatbot Configuration'}
            </button>
            <button type="button" className="admin-btn" onClick={() => setConfig(savedConfig)} disabled={saving}>
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminChatbotManager;

