# Travel Kin — Pre-Launch Roadmap

Checklist of every demo, local-only, and placeholder item identified during the codebase audit that must be completed or verified **before opening Travel Kin to the public**.

---

## Status Legend
- `[ ]` Not started
- `[~]` In progress / needs verification
- `[x]` Live & verified

---

## Already Live (Baseline)
- [x] Firebase Auth (Google & email sign-in) and Firestore user profiles
- [x] Creator/Admin access (`rolan.bacalla@gmail.com`) without verification walls
- [x] Local Guide application flow (`/become-a-guide`) & Admin Review Queue (`/admin/guides`)
- [x] Admin Portal (`/admin`) — destinations, users, guide reviews, opt-in first-party analytics
- [x] Trip photo EXIF/GPS stripping on upload (`components/dashboard/MemoriesView.tsx`)
- [x] Opt-in Cookie Consent gating analytics (`components/providers/CookieConsentProvider.tsx`)
- [x] Unverified vanity stats removed across public pages
- [x] Honest status labels (`Live`, `Demo Flow`, `Starter Data`, `Preview Only`) placed on prototype features

---

## Phase 1 — Critical Safety & Trust Blockers (P0)
*Must be live before inviting real solo travellers.*

- [ ] **Real Phone OTP & ID/Selfie Verification (`app/verify/page.tsx`)**
  - Replace hardcoded demo OTP (`482910`) and timed progress stages.
  - Integrate an accredited KYC / liveness provider (e.g., Persona, Stripe Identity, Onfido, Veriff) and SMS OTP service.
  - Update `users/{uid}.isVerified` **server-side only** via webhook / Admin SDK after provider confirmation (never trust a client flag).
  - Verify raw ID & selfie images are purged per your UK GDPR retention policy.
- [ ] **Real Emergency SOS & Trusted Contact Alerts (`components/safety/SafetyDashboard.tsx`)**
  - Wire SOS trigger to a server endpoint / Cloud Function that sends real SMS/email/push alerts with last known GPS coordinates to saved emergency contacts.
  - Keep clear offline guidance (local emergency call button e.g. `911` in PH / `1155` Tourist Police in TH, since data alerts require signal).
  - Decide and document exact support hours — only promise `24/7` response once real staffing or a partner hotline exists.
- [ ] **Real Block, Report & Moderation Queue (`components/dashboard/TravelCrewHub.tsx`)**
  - Persist user blocks and safety reports to Firestore (`blocks` / `reports` collections) instead of local state (`blockedKinIds`).
  - Add a **Safety Reports** review queue inside `/admin` so flagged accounts can be reviewed and suspended promptly.
  - Enforce blocked-user filtering on queries and messaging rules.
- [ ] **Final Security Rules & Auth Review (`firestore.rules`)**
  - Audit every collection rule before broad launch (default deny, strict schema validation, PII isolation).
  - Confirm regular users cannot write `role`, `isVerified`, `status`, or `isLocalGuide` on `users/{uid}`.
  - Confirm `.env` / API secrets stay strictly server-side (never committed or exposed to client).

---

## Phase 2 — Real Cloud Data Sync (P1)
*Replaces browser-only `localStorage` data so members don't lose trips when switching devices.*

- [ ] **Real-Time Messaging (`components/messages/MessagesView.tsx`, `lib/stores/useMessages.ts`)**
  - Move conversations and messages from local store to Firestore collections with verified-only security rules.
  - Wire unread counts and optional push notifications.
- [ ] **2-Min Safety Video Check (`components/dashboard/TravelCrewHub.tsx`)**
  - Integrate a privacy-safe video check flow (e.g., Daily, LiveKit, or moderated call request link) or remove the button until ready.
- [ ] **Cloud Sync for Day Plan, Votes & Community Feed (`components/dashboard/ItineraryView.tsx`, `components/dashboard/CommunityFeed.tsx`)**
  - Back shared itineraries, votes, and trip-split posts with Firestore so crews see live updates.
  - Keep **Offline Travel Vault**, **Arrival Check-In Timer**, and **Trip Budget Splitter** cached locally for offline access with optional cloud backup.
- [ ] **Live-Audited Safe Spots & Local Cheat Sheets (`components/map/InteractiveMap.tsx`, `lib/data/localSafetyGuides.ts`)**
  - Move starter safe-zone pins and emergency numbers into Firestore editable from `/admin`.
  - Manually verify every emergency hotline, port address, and safe meeting point before launch.

---

## Phase 3 — Content, Comms & Launch Hygiene (P2)
*Final polish and accuracy pass before public release.*

- [ ] **Real Newsletter Signup (`app/guides/page.tsx`)**
  - Connect the Weekly Travel Tips form to Firestore or an email provider (e.g., Resend, Brevo, Mailchimp) with double opt-in and unsubscribe support.
- [ ] **Replace Placeholder PDF (`public/solo-survival-kit.pdf`)**
  - Swap the 675-byte placeholder PDF with the real designed Solo Survival Kit guide.
- [ ] **Remove Temporary Preview Labels**
  - Once each item above is live, remove the `Demo Flow`, `Preview Only`, `Starter Data`, and placeholder notices in:
    - `app/safety-commitment/page.tsx`
    - `app/verify/page.tsx`
    - `app/guides/page.tsx`
    - `components/safety/SafetyDashboard.tsx`
    - `components/dashboard/TravelCrewHub.tsx`
- [ ] **Legal & Policy Accuracy Pass**
  - Update `app/privacy-policy/page.tsx`, `app/terms-of-service/page.tsx`, and `app/cookie-policy/page.tsx` to name the exact real KYC, SMS, email, and analytics providers chosen (remove any accreditation claims like DIATF / ISO 30107-3 unless confirmed by your actual vendor).
  - Double-check company details and support email links across `/login`, footer, and legal pages.
- [ ] **Production Build & Smoke Test**
  - Run full production build + lint + security rules deploy.
  - Test sign-up, login, verification, messaging, reporting, SOS, guide application, and admin approval end-to-end as both a regular user and admin on mobile & desktop.
