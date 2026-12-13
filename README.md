# kothakoli-Assistant

**kothakoli-Assistant** is a cloud-native control panel for **Kothakoli** (`https://kothakoli.com.bd/`) running completely on **Supabase + GitHub + Cloudflare** (`@opennextjs/cloudflare`).

## Features
- **Landing Pages (`kothakoli.com.bd`):** Add/list landing page URLs in Supabase (`landing_pages`) and fetch their page title, SEO metadata, and detected Meta Pixel IDs.
- **Facebook Page (`KothakoliArtbd`) Post & Ad Prep:** Generate Bangla/English Facebook posts, First Comment UTM links, and ad copy angles for any saved landing page URL, and publish directly via Meta Graph API.
- **Meta Pixel & Fake Traffic Guard:** Verify `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, and `Purchase` on any landing page URL and configure Anti-Bot / Fake Traffic Guard rules in Supabase.
- **Meta & API Settings:** Store `Meta Page ID`, `Ad Account ID`, `Pixel ID`, encrypted `Meta Graph Access Token`, and encrypted `Gemini API Key` in Supabase `system_settings`.

## Cloudflare Deployment
```bash
npm run build:cf
npm run deploy:cf
```
