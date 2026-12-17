# Chrome Web Store Listing — MapPulse

- **Name:** `MapPulse — Local Business Audit & Lead Clipper`
- **Category:** Productivity / Workflow & Planning
- **Language:** English
- **Pricing:** Free (up to 15 saved leads) · Pro **\$29/month**

## Short Description (132 chars max)
Audit Google Maps local business listings for missed-call pain, missing websites, and review gaps in 1 click. Export CSV.

## Detailed Description
Built for local SEO agencies, web designers, and B2B outreach teams who prospect on Google Maps.

**MapPulse** sits in your Chrome Side Panel and turns any Google Maps listing into a scored lead card in 1 click:
- **Instant Opportunity Score (0–100):** Automatically flags businesses with 3.0–4.6★ ratings, <100 reviews, missing websites, or customer reviews mentioning missed calls/voicemail.
- **1-Click Pipeline & Status Tracking:** Track prospects as `new`, `contacted`, `replied`, or `won`.
- **1-Click CSV & Markdown Export:** Export clean prospect sheets or copy formatted Markdown audit tables for client proposals.
- **100% Local & Private:** Saved exclusively in `chrome.storage.local`. Zero scraping bots or background requests.

## Permission Justifications
- `sidePanel`: Displays the MapPulse audit pipeline beside Google Maps tabs.
- `storage`: Persists saved leads and Pro unlock state locally in `chrome.storage.local`.
- `activeTab` & `scripting`: Reads visible listing text only when the user clicks "+ Audit & Clip Listing".
- `tabs`: Reads the active tab title and URL when auditing a listing.
- `host_permissions` (`google.com/maps/*`, `maps.google.com/*`): Enables 1-click audit extraction on Google Maps listings.
