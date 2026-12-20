# Travel Kin — Living Product Requirements Document (PRD)

**Status:** Living Source of Truth (Updated 20 Dec 2026)  
**Target Audience:** Solo travellers exploring the Philippines & Southeast Asia, Kin Local Guides, and Travel Kin Admins  
**Companion Trackers:** `LAUNCH_ROADMAP.md`, `/admin/roadmap`, and `/admin/prd` (Google Drive sync)

---

## 1. Product Vision & Principles
Travel Kin helps solo travellers explore confidently by combining **curated destination guidance**, **small-group spontaneity**, **vetted local guides**, and **honest, offline-resilient safety tooling**—without forcing upfront cost anxiety or high-friction verification walls while browsing.

- **Value before cost:** Lead discovery with atmosphere, solo suitability, landmarks, and qualitative Spend Tiers (`Budget-friendly`, `Moderate`, `Higher-end`).
- **Tiered trust (no verification fatigue):** Browse destinations freely → light trust for small group participation → full ID verification for hosting and 1-on-1 messaging.
- **Zero dead ends:** Unlisted searches fall back gracefully to typo correction, clearly labelled draft previews, closest curated hubs, and community Live Spots.
- **Honest safety engineering:** Communicate connectivity limitations transparently and pair pre-descent snapshots, viewer-side deadline tracking, offline action queuing, and native SMS/call fallbacks.

---

## 2. Implemented Features (Current Baseline)
- Firebase Auth (Google & email sign-in), Firestore profiles, creator/admin role gates (`rolan.bacalla@gmail.com`).
- Local Guide applications (`/become-a-guide`) and Admin review queue (`/admin/guides`).
- Admin Portal (`/admin`) — destinations, users, guide reviews, opt-in first-party analytics, safety beacons, destination queue, launch roadmap, and Google Drive PRD workspace.
- **Qualitative Spend Tiers** across homepage cards, `/destinations`, `/destinations/[id]` Trip Snapshot, Draft preview, and Live Spots.
- **Live Spots ("Live Now"):** Real-time expiring micro-group invites with bill-style clarity (`order_your_own`, `split_table`, `free_meetup`), capability URLs (`/spot/[token]`), atomic RSVP batch rules, and Local Guide flags.
- **Unlisted Destination Drafting & Admin Queue (`/admin/requests`):** Search-time draft previews with dual-key 6h caching, nearest curated hub fallbacks, matching Live Spots nearby, Kin Local Guide contribution flagging, duplicate demand grouping, and atomic group promotion/dismissal.
- **Spelling Typo Correction:** Zero-dependency Damerau-Levenshtein fuzzy matcher on `/destinations`, `/guides`, and `DraftDestinationModal`.
- **Low-Signal / Underground Venue Check-Ins:** Dead-zone mode with `+15m/+20m/+30m` grace buffers, optional battery snapshot, offline action queue replay on reconnect, viewer-side deadline derivation on `/sos/[token]`, and one-tap **Set Check-In** launch from Live Spots.
- **EXIF/GPS stripping** on uploaded trip photos and opt-in cookie consent gating analytics.
- **Persistent Block, Report & Moderation Queue (`/admin/reports`):** Private `users/{uid}/blocked_users` and `safety_reports` collections in Firestore, shared `ReportBlockModal` on Crew Hub and Live Spots, real-time hiding/restoring of blocked targets, and admin actions to review, close reported Live Spots, or suspend accounts.
- **Live Spot RSVP Venue Privacy:** Exact venue names, Google Maps pins, share-sheet titles, and check-in prefill names unlock only after RSVP (or for the host/admin).
- **Progressive Philippines Discovery:** 35 PH destinations with curated homepage carousel, `Start here` route guide banner, 4 horizontal shelves, macro-region quick-tabs, and progressive pagination—without exposing public catalog counts.

---

## 3. Recommended Items & Audit Gaps Still Open
| Priority | Area | Item | Status |
| :--- | :--- | :--- | :--- |
| **High** | Safety & Trust | Real Phone OTP & KYC / Liveness Verification | Open (`p0_real_kyc_otp`) |
| **High** | Safety & Dead-Zone | Unattended Server-Side SMS Escalation for Zero-Signal Venues | Open (requires Cloud Scheduler + SMS provider) |
| **Medium** | Destinations | Solo Safety Snapshot on guides (night walkability, Grab, ATM/cash tips, phone-snatch & drink-spiking reminders) | Open |
| **Medium** | Admin Queue | Fuzzy duplicate grouping + Firestore `orderBy("createdAt", "desc")` in `/admin/requests` | Open |
| **Low** | Copy Hygiene | Clean up residual `£` split prices outside destinations (`lib/data.ts:157`, `app/crew`, `app/become-a-guide`, `CommunityFeed`, `ItineraryView`, unused `budgetTip`) | Open |
| **Low** | Navigation | Wire static `/dashboard` top search bar | Open |
| **Low** | Content & Launch | Real newsletter signup, replace placeholder `public/solo-survival-kit.pdf`, remove preview labels once backed, legal policy final pass, E2E smoke test | Open (`p2_*`) |
| **Low** | Offline Resilience | Cached venue + emergency card per Live Spot | Open |

See `LAUNCH_ROADMAP.md` for full P0/P1/P2 task checklists and `/admin/prd` to sync this PRD with Google Drive roadmaps.
