# Magnevents — Production Monorepo

Production codebase for **[magnevents.in](https://www.magnevents.in/)**, a live artist booking platform for weddings, corporate events, and private parties across India.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Repository Structure](#repository-structure)
- [Portals & Core Features](#portals--core-features)
- [SEO & Programmatic Growth](#seo--programmatic-growth)
- [Performance & Core Web Vitals](#performance--core-web-vitals)
- [Analytics & Conversion Tracking](#analytics--conversion-tracking)
- [CloudFront Caching Strategy](#cloudfront-caching-strategy)
- [Infrastructure & Deployment](#infrastructure--deployment)
- [Local Development](#local-development)
- [Post-Deploy Checklist](#post-deploy-checklist)

---

## Architecture Overview

```mermaid
flowchart LR
    User["Users / Googlebot"] --> CF["Amazon CloudFront\n(E2PCEY790W6EEG)"]
    CF --> Nginx["Nginx Reverse Proxy\n(Ubuntu / HTTPS)"]
    Nginx --> PM2["PM2 (root)\nbooking-platform (Next.js 14)"]
    PM2 --> DB["Database\n(database/)"]
    CF --> S3["Amazon S3\nmagnevents-media-in-051383283274"]
    GHA["GitHub Actions\n(.github/)"] --> EC2["AWS EC2 (ap-south-1)\ni-05a16ae9c6f5118ea"]
    EC2 --> PM2
    GHA --> CF
```

### Request Flow
1. **Edge & CDN:** All public traffic enters through **Amazon CloudFront (`E2PCEY790W6EEG`)**, serving cached static bundles (`/_next/static/*`), compressed WebP images, and edge-cached HTML pages.
2. **Reverse Proxy:** **Nginx** on EC2 terminates origin traffic, applies gzip compression and security headers (HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`), and forwards requests to Next.js.
3. **Application Layer:** Managed by **PM2** (`booking-platform`, running under `PM2_HOME=/root/.pm2`) using Next.js 14 App Router SSR/SSG.
4. **Media & Storage:** Production media, optimized assets, and deployment artifacts live in **Amazon S3 (`magnevents-media-in-051383283274`)**.
5. **Data Layer:** Schema, migrations, and helpers live in `database/`; static datasets and SEO configuration live in `data/`.

---

## Applications

### 1. Customer Booking Platform (`booking-platform-aws/`)
- **Purpose:** Public-facing live artist booking website ([magnevents.in](https://www.magnevents.in/)).
- **Tech Stack:** Next.js 14 (App Router, SSR/SSG), React, CSS Modules / custom design tokens, `next/image` (WebP/AVIF).
- **Key Features:**
  - Homepage with optimized WebP hero/spotlight carousel and lazy-loaded video modals (`HeroSection.jsx`, `VideoModal.jsx`).
  - AI-powered artist search (`/ai-search`).
  - Dynamic city & category SEO landing pages (`/city/[city_slug]`, `/artists/[slug]/[city]`, `/services`, `/weddings`).
  - Artist profile pages, booking inquiry forms, and WhatsApp/call coordinator CTAs.
  - Automated SEO registry & sitemap generation (`lib/seo/seoCategoriesRegistry.js`, `lib/seo/sitemapBuilder.js`) and home cache management (`app/utils/homeCacheManager.js`).

### 2. Admin Portal (`admin-portal-aws/`)
- **Purpose:** Internal operations dashboard for managing artists, bookings, requests, forms, pricing, and SEO content.
- **Tech Stack:** Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui, DynamoDB `/api/db` client (`database/connection/db-client.ts`).
- **Key Features:**
  - Artist management & verification (`CreateArtistModal.tsx`, `PortalArtistVerificationView.tsx`).
  - Booking & team/artist request workflows, manual bookings, and custom email logs.
  - Dynamic form builder, pricing tiers, categories, sliders, and Diwali/campaign offers.
  - SEO blog generator, CloudWatch/health monitoring, and analytics dashboards.

### 3. Artist Portal (`artist-portal-aws/`)
- **Purpose:** Self-serve onboarding and profile management portal for artists.
- **Key Features:** Artist registration, portfolio/media uploads, and profile updates.

## Repository Structure

| Directory | Description |
| --- | --- |
| `booking-platform-aws/` | Customer-facing **Next.js 14** app (SSR/SSG, SEO city/category pages, artist directories, booking forms) |
| `artist-portal-aws/` | Artist onboarding, profile editing, and media management portal |
| `admin-portal-aws/` | Internal admin dashboard for artists, bookings, and email logs |
| `database/` | Database schema, migrations, and DynamoDB `/api/db` client (`database/connection/db-client.ts`) |
| `data/` | Static datasets and programmatic SEO configuration |
| `scripts/` | Build, maintenance, media optimization, and monitoring scripts |
| `.github/` | CI/CD workflows (GitHub Actions) |

---

## Portals & Core Features

- **Customer Booking Platform (`booking-platform-aws/`):**
  - Browse verified singers, live bands, DJs, anchors, and performers by city and event category.
  - Programmatic city + category landing pages and artist directory views (`/artists`, `/artists/[city]/[category]`).
  - Lead capture and booking inquiry forms connected to Google Ads conversion tracking.
- **Artist Portal (`artist-portal-aws/`):**
  - Self-service onboarding and profile management for artists.
  - Portfolio image and video uploads backed by S3.
- **Admin Portal (`admin-portal-aws/`):**
  - Internal dashboard to review artists, manage bookings, and inspect email delivery logs.

---

## SEO & Programmatic Growth

Magnevents relies heavily on organic search across Indian cities and event categories:

- **Programmatic SEO Landing Pages:**
  - Dynamic city/category routes such as `/artists/[city]/[category]` and `/dj-in-[city]` (e.g., `/dj-in-delhi-ncr`).
  - Dedicated seasonal/campaign coverage including **February wedding & couples** search intent pages.
- **Sitemaps & Discoverability:**
  - Automated sitemap generation serving all indexable city, category, artist, and content URLs.
  - Canonical URLs, Open Graph tags, and semantic metadata across pages.
- **Crawl & Error Monitoring:**
  - Regular checks of `/var/log/nginx/access.log` on EC2 for Googlebot crawl volume, status-code breakdown (`200`, `301`/`308`, `404`, `5xx`), and hourly crawl rate.
  - Latest snapshot (Dec 30, 2026): **3,657 total Googlebot hits** (`3,545` `200 OK`, rising to **220–270 hits/hr**).
  - Known `404` categories monitored for cleanup/redirects: unmapped city/category slugs, retired/typo URLs, stale chunk references after deploys, and bot scanner probes.
- **Security & Crawler Hygiene:**
  - Security headers enforced at Nginx (`strict-transport-security`, `x-content-type-options: nosniff`, `x-frame-options: SAMEORIGIN`).
  - Permissions-Policy cleaned of deprecated/unrecognized features (e.g., `browsing-topics`).

---

## Performance & Core Web Vitals

### Latest Verified Lighthouse Scores (`https://www.magnevents.in/`, Dec 30, 2026)

| Profile | Performance | Accessibility | Best Practices | SEO | FCP | LCP | SI | TBT | CLS | TTFB |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Mobile** | **90** | **95** | **100** | **100** | `1.4s` | `3.5s` | `1.4s` | `120ms` | `0` | `8ms` |
| **Desktop** | **100** | **95** | **100** | **100** | `0.3s` | `0.7s` | `0.4s` | `0ms` | `0` | `10ms` |

### Key Optimizations Applied
- **WebP Media Pipeline:** Converted and compressed heavy hero/card/poster assets to WebP (e.g., resized featured cards to match rendered dimensions).
- **Fonts:** Removed render-blocking `@import` rules for `fonts.googleapis.com` inside CSS files.
- **Zero Layout Shift (`CLS: 0`):** Reserved dimensions for media and hero sections to keep layout stable on both mobile and desktop.
- **Edge Compression:** Gzip enabled at Nginx/CloudFront for HTML, CSS, and JS responses.

---

## Analytics & Conversion Tracking

All tracking scripts load with `strategy="lazyOnload"` in `booking-platform-aws/app/layout.jsx` to keep page speed high without breaking attribution:

| Platform | ID | Purpose |
| --- | --- | --- |
| Google Tag Manager | `GTM-KRH84LZ5` | Tag orchestration & event triggers |
| Google Analytics 4 | `G-VBP8HRFLFG` | Primary traffic & engagement analytics |
| Google Analytics 4 | `G-F1VERBXK87` | Secondary analytics property |
| Google Ads | `AW-16657289873` | Form-fill conversion tracking & remarketing |

> **Important:** Do **not** remove, defer past interaction, or block these tags during performance optimizations—form-fill conversions depend on them.

---

## CloudFront Caching Strategy

- **Static bundles (`/_next/static/*`):** Cached at the CloudFront edge for fast repeat and global loads.
- **HTML / SEO pages:** Served with `s-maxage=86400, stale-while-revalidate` and `cdn-cache-control: public, s-maxage=86400, stale-while-revalidate=604800` so Googlebot and users receive fast edge responses while staying fresh.
- **API routes (`/api/*`):** Never edge-cached so forms, bookings, auth, and cron endpoints always hit the live server.
- **Cache Invalidations:** After deploying UI or static asset updates, invalidate `/*` (or targeted paths such as `/artists`, `/artists/*`, `/`) on distribution `E2PCEY790W6EEG` to prevent old HTML from referencing removed `_next/static/chunks/*` files.

---

## Local Development (All Portals)

### 1. Customer Booking Platform (`booking-platform-aws`)
```bash
cd booking-platform-aws
npm install
npm run dev
```

### 2. Admin Portal (`admin-portal-aws`)
```bash
cd admin-portal-aws
npm install
npm run dev
```

### 3. Artist Portal (`artist-portal-aws`)
```bash
cd artist-portal-aws
npm install
npm run dev
```

To build and run any app in production mode locally:

```bash
npm run build
npm run start
```

## Infrastructure & Deployment

| Component | Value / Location |
| --- | --- |
| AWS Region | `ap-south-1` (Mumbai) |
| EC2 Instance | `i-05a16ae9c6f5118ea` |
| App Directory (EC2) | `/home/ubuntu/final_production/booking-platform-aws` |
| PM2 Process | `booking-platform` (`PM2_HOME=/root/.pm2`) |
| CloudFront Distribution | `E2PCEY790W6EEG` |
| S3 Bucket | `s3://magnevents-media-in-051383283274/` |

### Local Development

```bash
# Customer-facing booking platform
cd booking-platform-aws
npm install
npm run dev
```

Production build locally:

```bash
cd booking-platform-aws
npm run build
npm run start
```

### Post-Deploy Checklist
1. Restart PM2 on EC2:
   ```bash
   export PM2_HOME=/root/.pm2
   pm2 restart booking-platform --update-env
   ```
2. Run a CloudFront invalidation on `E2PCEY790W6EEG` (`/*` or changed routes) so new HTML and JS chunks stay in sync.
3. Spot-check live pages (`/`, `/artists`, `/dj-in-delhi-ncr`) and confirm HTTP `200` with no missing `_next/static/chunks/*` 404s.
