# Google Search Console, GA4 & Bing Webmaster Setup Guide

> **Note:** No fabricated verification codes or tracking IDs have been added to the codebase. Complete these steps using TTZ Fitness's official Google account.

## 1. Google Search Console (GSC)
1. Sign in at https://search.google.com/search-console with the TTZ Fitness Google account.
2. Choose **Domain** property (`ttzfitness.in`) and verify ownership via DNS TXT record at your domain registrar.
3. Once verified, open **Sitemaps** and submit: `https://ttzfitness.in/sitemap.xml`.
4. Use **URL Inspection** to test and request indexing for:
   - `https://ttzfitness.in/`
   - `https://ttzfitness.in/ladies-fitness-floor`
   - `https://ttzfitness.in/programs`
   - `https://ttzfitness.in/membership`

## 2. Google Analytics 4 (GA4) & Conversion Events
- Currently, PostHog is active in `frontend/public/index.html`. If adding GA4 (`G-XXXXXXXXXX`), add the `gtag.js` snippet with your real Measurement ID and configure key events for:
  - `whatsapp_click` (clicks on `wa.me` links)
  - `phone_call_click` (clicks on `tel:` links)
  - `directions_click` (clicks on Google Maps link)
  - `contact_form_submit` (`#contact-form` submission)
  - `ladies_floor_explore` (`.floor-entrance__cta` click)

## 3. Bing Webmaster Tools
1. Sign in at https://www.bing.com/webmasters.
2. Import directly from Google Search Console or verify via DNS, then submit `https://ttzfitness.in/sitemap.xml`.

