import React, { useState, useEffect, useCallback, useContext } from 'react';
import axios from 'axios';
import { SiteSettingsContext } from '../context/SiteSettingsContext';
import { DEFAULT_MEMBERSHIP_PLANS } from '../data/chatbotKnowledge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || `http://${window.location.hostname}:8001`;

const AdminMembershipManager = ({ token, onNotify, onError }) => {
  const siteCtx = useContext(SiteSettingsContext);
  const [plans, setPlans] = useState([]);
  const [savedPlans, setSavedPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await axios.get(`${BACKEND_URL}/api/admin/membership-plans`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = Array.isArray(resp.data) && resp.data.length > 0 ? resp.data : DEFAULT_MEMBERSHIP_PLANS;
      setPlans(data);
      setSavedPlans(data);
    } catch {
      setPlans(DEFAULT_MEMBERSHIP_PLANS);
      setSavedPlans(DEFAULT_MEMBERSHIP_PLANS);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) loadPlans();
  }, [token, loadPlans]);

  const updatePlanField = (index, field, value) => {
    setPlans((prev) => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
  };

  const handleAddPlan = () => {
    const newPlan = {
      id: `plan-${Date.now()}`,
      duration: 'New Plan',
      price: '₹0',
      bonus: '',
      description: '',
      features: ['All Equipment Access', 'Group Classes', 'Nutrition Guidance', 'Locker Facility'],
      popular: false,
      enabled: true,
      sort_order: plans.length,
    };
    setPlans((prev) => [...prev, newPlan]);
  };

  const handleDeletePlan = (index) => {
    if (!window.confirm(`Delete "${plans[index].duration}" plan?`)) return;
    setPlans((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMove = (index, dir) => {
    const target = dir === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= plans.length) return;
    const next = [...plans];
    [next[index], next[target]] = [next[target], next[index]];
    setPlans(next);
  };

  const handleSave = async () => {
    for (const p of plans) {
      if (!p.duration?.trim() || !p.price?.trim()) {
        onError('Each membership plan must have a duration and price.');
        return;
      }
    }
    setSaving(true);
    try {
      const resp = await axios.put(`${BACKEND_URL}/api/admin/membership-plans`, plans, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlans(resp.data);
      setSavedPlans(resp.data);
      await siteCtx?.refreshSiteData?.();
      onNotify('Membership plans saved & synced to website + chatbot!');
    } catch (err) {
      onError(err.response?.data?.detail || 'Failed to save membership plans. Previous configuration preserved.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setPlans(savedPlans);
  };

  return (
    <div className="admin__settings-card" style={{ marginBottom: '2rem' }}>
      <div className="admin-subhead">
        <div>
          <h2 className="admin__settings-title">Membership &amp; Pricing Management</h2>
          <p className="admin-subhead__note">
            Single source of truth for the Membership section, /membership page, and Chatbot responses.
          </p>
        </div>
        <div className="admin-subhead__actions">
          <button type="button" className="admin-btn" onClick={() => setShowPreview((v) => !v)}>
            {showPreview ? 'Hide Preview' : 'Preview'}
          </button>
          <button type="button" className="admin-btn admin-btn--primary" onClick={handleAddPlan}>
            + Add Plan
          </button>
        </div>
      </div>

      {loading ? (
        <div className="admin__loading">Loading membership plans…</div>
      ) : (
        <div className="admin-list">
          {plans.map((plan, idx) => (
            <div key={plan.id || idx} className={`admin-plan-row ${plan.enabled === false ? 'admin-plan-row--disabled' : ''}`}>
              <div className="admin-plan-grid">
                <div className="admin-field">
                  <label className="admin-label">Duration</label>
                  <input
                    className="admin-input"
                    type="text"
                    value={plan.duration}
                    onChange={(e) => updatePlanField(idx, 'duration', e.target.value)}
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Price</label>
                  <input
                    className="admin-input"
                    type="text"
                    value={plan.price}
                    onChange={(e) => updatePlanField(idx, 'price', e.target.value)}
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Offer / Free Months</label>
                  <input
                    className="admin-input"
                    type="text"
                    placeholder="e.g. 1 Month Free"
                    value={plan.bonus || ''}
                    onChange={(e) => updatePlanField(idx, 'bonus', e.target.value)}
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Description</label>
                  <input
                    className="admin-input"
                    type="text"
                    value={plan.description || ''}
                    onChange={(e) => updatePlanField(idx, 'description', e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-plan-controls">
                <label className="admin-check">
                  <input
                    type="checkbox"
                    checked={plan.enabled !== false}
                    onChange={(e) => updatePlanField(idx, 'enabled', e.target.checked)}
                  />
                  <span>Enabled</span>
                </label>
                <label className="admin-check">
                  <input
                    type="checkbox"
                    checked={!!plan.popular}
                    onChange={(e) => updatePlanField(idx, 'popular', e.target.checked)}
                  />
                  <span>Featured / Best Value</span>
                </label>
                <div className="admin-plan-btns">
                  <button type="button" className="admin-btn admin-btn--icon" onClick={() => handleMove(idx, 'up')} disabled={idx === 0}>↑</button>
                  <button type="button" className="admin-btn admin-btn--icon" onClick={() => handleMove(idx, 'down')} disabled={idx === plans.length - 1}>↓</button>
                  <button type="button" className="admin-btn admin-btn--danger" onClick={() => handleDeletePlan(idx)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showPreview && (
        <div className="admin-preview">
          <div className="admin-preview__title">Live Preview (Published Plans)</div>
          <div className="admin-preview__grid">
            {plans.filter((p) => p.enabled !== false).map((p, i) => (
              <div key={i} className="admin-preview__card">
                <strong>{p.duration}</strong> — {p.price}
                {p.bonus ? <span> (+ {p.bonus})</span> : null}
                {p.popular ? <span className="admin-preview__tag">Best Value</span> : null}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="admin-footer-actions">
        <button type="button" className="admin-btn admin-btn--primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Membership Plans'}
        </button>
        <button type="button" className="admin-btn" onClick={handleCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </div>
  );
};

export default AdminMembershipManager;

