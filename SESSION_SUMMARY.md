# Magnevents AWS — Session Summary & Backup

**Date:** 2026-12-09
**EC2 Instance:** `54.66.238.47` (`i-0e573b29f30f1f4ef`, `t4g.small`, `ap-southeast-2`)
**SSH Key:** `C:\Users\avani\.ssh\magnevents-aws-booking-ed25519` (`ubuntu@54.66.238.47`)

## 1. Backup Contents (`C:\Users\avani\Desktop\magnevents-aws`)
- `booking-platform-aws/` — Public booking platform (Next.js 14)
- `admin-portal-aws/` — Admin portal (Next.js 15)
- `artist-portal-aws/` — Artist & Director portal (Next.js 14)


## 2. Key Work Completed in This Session
1. **Resilient Dual-Database Data Fetching (`booking-platform-aws`)**
   - Created `lib/db/dynamoClient.js` (`DynamoDBDocumentClient` + `DYNAMODB_TABLES`).
   - Created `lib/db/fallbackFetcher.js` (`fetchWithFallback` with `2500ms` `Promise.race` timeout, automatic fallback to Supabase on error/timeout/empty array, and structured `console.warn` logs).
   - Updated `app/utils/fetchTopArtists.js` (`getLiveArtistsPool()`) to use `fetchWithFallback` (DynamoDB `magnevents-public-booking` primary -> Supabase fallback).
   - Added `app/api/health/db/route.js` (`GET /api/health/db`) returning independent DynamoDB and Supabase status/counts.

2. **AWS CloudFront CDN**
   - Authenticated AWS CLI profile `magnevents` (`ap-southeast-2`).
   - Created CloudFront distribution `EQC0HL081KXBI` (`https://d2yhj5guownair.cloudfront.net`) with `/_next/static/*` cached (`CachingOptimized`) and `*` uncached (`CachingDisabled` + `AllViewer`).

3. **Admin Portal Google OAuth (`admin-portal-aws`)**
   - Added `src/app/api/admin/auth/google/route.ts` and `src/app/api/admin/auth/google/callback/route.ts`.
   - Added **Sign in with Google** button & callback handler in `src/app/login/page.tsx`.

4. **Artist Portal Performer Directory Fix (`artist-portal-aws`)**
   - Added `app/api/admin/artists/list/route.ts` querying DynamoDB `magnevents-private-artist` (filtering out non-artist records like `BOOKING#` and `IMAGE#`) with Supabase service-role fallback.
   - Updated `lib/auth/adminAuthContext.tsx` to fall back to `/api/admin/artists/list`.

5. **EC2 Cleanup**
   - Stopped and removed all Docker containers, pruned Docker images/volumes, removed `/opt/magnevents/*`, and created a fresh empty `/opt/magnevents` directory.
