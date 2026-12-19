export type RoadmapPhase = "P0" | "P1" | "P2";
export type RoadmapStatus = "todo" | "in_progress" | "done";

export interface RoadmapTask {
  id: string;
  phase: RoadmapPhase;
  phaseTitle: string;
  title: string;
  summary: string;
  details: string[];
  files: string[];
  previewHref?: string;
  previewLabel?: string;
}

export interface RoadmapProgressRecord {
  status: RoadmapStatus;
  notes: string;
  updatedAt?: string;
  updatedBy?: string;
}

export const ROADMAP_PHASE_META: Record<
  RoadmapPhase,
  { label: string; shortLabel: string; description: string }
> = {
  P0: {
    label: "Phase 1 · Safety & Trust Blockers",
    shortLabel: "P0 Blockers",
    description: "Must be completed before inviting real solo travellers.",
  },
  P1: {
    label: "Phase 2 · Cloud Data Sync",
    shortLabel: "P1 Cloud Sync",
    description: "Move browser-only data to Firestore so trips sync across devices.",
  },
  P2: {
    label: "Phase 3 · Content & Launch Hygiene",
    shortLabel: "P2 Hygiene",
    description: "Final content, email delivery, policy accuracy, and smoke checks.",
  },
};

export const BASELINE_LIVE_ITEMS: { title: string; detail: string }[] = [
  {
    title: "Google & email sign-in",
    detail: "Real Firebase Auth with Firestore user profiles and role checks.",
  },
  {
    title: "Creator/Admin unrestricted access",
    detail: "rolan.bacalla@gmail.com bypasses ID and guide approval gates.",
  },
  {
    title: "Local Guide applications & review queue",
    detail: "Saves to Firestore and reviewed inside /admin/guides.",
  },
  {
    title: "Admin Portal & opt-in analytics",
    detail: "Destinations, users, guide reviews, and consent-gated event logs.",
  },
  {
    title: "Photo EXIF/GPS stripping",
    detail: "Uploaded trip photos are re-encoded via canvas to remove GPS metadata.",
  },
  {
    title: "Honest copy & status labels",
    detail: "Unverified stats removed and preview features labeled across pages.",
  },
];

export const LAUNCH_ROADMAP_TASKS: RoadmapTask[] = [
  {
    id: "p0_real_kyc_otp",
    phase: "P0",
    phaseTitle: "Safety & Trust Blockers",
    title: "Real Phone OTP & ID/Selfie Verification",
    summary:
      "Replace the demo SMS code (482910) and timed verification stages with a real SMS + KYC/liveness provider.",
    details: [
      "Integrate an accredited KYC / liveness provider (e.g., Persona, Stripe Identity, Onfido, or Veriff) and SMS OTP service.",
      "Update users/{uid}.isVerified server-side via webhook/Admin SDK only — never trust a client flag.",
      "Confirm raw ID and selfie captures are purged per your UK GDPR retention policy.",
    ],
    files: ["app/verify/page.tsx"],
    previewHref: "/verify",
    previewLabel: "Open /verify",
  },
  {
    id: "p0_real_sos_alerts",
    phase: "P0",
    phaseTitle: "Safety & Trust Blockers",
    title: "Real Emergency SOS & Trusted Contact Alerts",
    summary:
      "Connect the SOS slider and Quiet Watch mode to real SMS/email/push dispatch with last known GPS.",
    details: [
      "Wire SOS trigger to a server endpoint that sends real alerts to saved emergency contacts.",
      "Keep clear offline guidance (local emergency call numbers like 911 PH / 1155 TH) since data alerts require signal.",
      "Only promise 24/7 response once real staffing or a partner hotline is live.",
    ],
    files: ["components/safety/SafetyDashboard.tsx"],
    previewHref: "/dashboard?tab=safety",
    previewLabel: "Open Safety Tab",
  },
  {
    id: "p0_block_report_queue",
    phase: "P0",
    phaseTitle: "Safety & Trust Blockers",
    title: "Real Block, Report & Moderation Queue",
    summary:
      "Persist member blocks and safety reports in Firestore instead of local browser state.",
    details: [
      "Add Firestore blocks and reports collections with strict security rules.",
      "Add a Safety Reports review queue inside /admin to review and suspend accounts promptly.",
      "Filter blocked users out of queries and messaging rules.",
    ],
    files: ["components/dashboard/TravelCrewHub.tsx"],
    previewHref: "/dashboard?tab=hub",
    previewLabel: "Open Crew Hub",
  },
  {
    id: "p0_rules_audit",
    phase: "P0",
    phaseTitle: "Safety & Trust Blockers",
    title: "Final Firestore Security Rules & Secrets Audit",
    summary:
      "Review every Firestore rule, test regular-user restrictions, and confirm no secrets reach the client.",
    details: [
      "Verify regular users cannot write role, isVerified, status, or isLocalGuide on users/{uid}.",
      "Check default deny, schema validation, and PII isolation across all collections.",
      "Confirm API secrets live strictly in server-side environment variables.",
    ],
    files: ["firestore.rules", "firebase-blueprint.json"],
  },
  {
    id: "p1_realtime_messages",
    phase: "P1",
    phaseTitle: "Cloud Data Sync",
    title: "Real-Time Messaging & Push Notifications",
    summary:
      "Move conversations and unread counts from local browser storage into verified-only Firestore collections.",
    details: [
      "Store messages in Firestore subcollections with participant-only read/write rules.",
      "Gate message creation on verified status server-side in security rules.",
      "Add optional push or email notifications for new messages.",
    ],
    files: ["components/messages/MessagesView.tsx", "lib/stores/useMessages.ts"],
    previewHref: "/dashboard?tab=messages",
    previewLabel: "Open Messages",
  },
  {
    id: "p1_video_check",
    phase: "P1",
    phaseTitle: "Cloud Data Sync",
    title: "2-Min Safety Video Check Integration",
    summary:
      "Connect the preview video check button to a privacy-safe video provider or hide it until ready.",
    details: [
      "Integrate a lightweight video provider (e.g., Daily or LiveKit) with short-lived room tokens.",
      "Ensure no personal phone numbers or external links are exposed before mutual acceptance.",
    ],
    files: ["components/dashboard/TravelCrewHub.tsx"],
    previewHref: "/dashboard?tab=hub",
    previewLabel: "Open Crew Hub",
  },
  {
    id: "p1_cloud_trip_sync",
    phase: "P1",
    phaseTitle: "Cloud Data Sync",
    title: "Cloud Sync for Day Plan, Votes & Community Feed",
    summary:
      "Back shared itineraries, votes, and trip-split posts with Firestore so crews see live updates.",
    details: [
      "Move ItineraryView and CommunityFeed state from localStorage into Firestore.",
      "Keep Offline Travel Vault, Arrival Timer, and Budget Splitter cached locally for offline use with optional backup.",
    ],
    files: [
      "components/dashboard/ItineraryView.tsx",
      "components/dashboard/CommunityFeed.tsx",
    ],
    previewHref: "/dashboard?tab=plans",
    previewLabel: "Open Day Plan",
  },
  {
    id: "p1_verified_safe_spots",
    phase: "P1",
    phaseTitle: "Cloud Data Sync",
    title: "Live-Audited Safe Spots & Local Cheat Sheets",
    summary:
      "Move starter safe-zone pins and emergency numbers into Firestore editable from the Admin Portal.",
    details: [
      "Move hardcoded pins from InteractiveMap and localSafetyGuides into Firestore collections.",
      "Manually verify every emergency number, port address, and public meeting point before launch.",
    ],
    files: [
      "components/map/InteractiveMap.tsx",
      "lib/data/localSafetyGuides.ts",
    ],
    previewHref: "/safety-commitment",
    previewLabel: "Open Safety Page",
  },
  {
    id: "p2_real_newsletter",
    phase: "P2",
    phaseTitle: "Content & Launch Hygiene",
    title: "Real Weekly Newsletter Signup",
    summary:
      "Connect the Weekly Travel Tips form on /guides to Firestore or an email delivery provider.",
    details: [
      "Store signups in Firestore or connect Resend / Brevo / Mailchimp.",
      "Add double opt-in confirmation and a working unsubscribe link (UK PECR compliance).",
    ],
    files: ["app/guides/page.tsx"],
    previewHref: "/guides",
    previewLabel: "Open /guides",
  },
  {
    id: "p2_real_pdf",
    phase: "P2",
    phaseTitle: "Content & Launch Hygiene",
    title: "Replace Placeholder Solo Survival Kit PDF",
    summary:
      "Swap the 675-byte placeholder file with the finished, designed Solo Survival Kit PDF.",
    details: [
      "Upload the real PDF to public/solo-survival-kit.pdf and test downloads on mobile and desktop.",
      "Remove the 'Placeholder file' notice from /guides once replaced.",
    ],
    files: ["public/solo-survival-kit.pdf", "app/guides/page.tsx"],
    previewHref: "/guides",
    previewLabel: "Open /guides",
  },
  {
    id: "p2_remove_preview_labels",
    phase: "P2",
    phaseTitle: "Content & Launch Hygiene",
    title: "Remove Temporary Demo & Preview Labels",
    summary:
      "Flip each temporary status notice off only after its real production backend is verified live.",
    details: [
      "Update Safety Commitment hero strip and 2×2 cards.",
      "Remove demo/preview banners from /verify, /guides, SafetyDashboard, and TravelCrewHub.",
    ],
    files: [
      "app/safety-commitment/page.tsx",
      "app/verify/page.tsx",
      "app/guides/page.tsx",
      "components/safety/SafetyDashboard.tsx",
      "components/dashboard/TravelCrewHub.tsx",
    ],
    previewHref: "/safety-commitment",
    previewLabel: "Open Safety Page",
  },
  {
    id: "p2_legal_accuracy",
    phase: "P2",
    phaseTitle: "Content & Launch Hygiene",
    title: "Legal, Privacy & Support Email Final Pass",
    summary:
      "Align Privacy, Terms, and Cookie policies with the exact real vendors chosen before launch.",
    details: [
      "Name the actual KYC, SMS, email, and analytics providers used (only claim DIATF / ISO 30107-3 if confirmed by your vendor).",
      "Verify company registration info and support email links across login, footer, and policy pages.",
    ],
    files: [
      "app/privacy-policy/page.tsx",
      "app/terms-of-service/page.tsx",
      "app/cookie-policy/page.tsx",
    ],
    previewHref: "/privacy-policy",
    previewLabel: "Open Privacy Policy",
  },
  {
    id: "p2_smoke_test",
    phase: "P2",
    phaseTitle: "Content & Launch Hygiene",
    title: "Production Build & End-to-End Smoke Test",
    summary:
      "Run final build checks and test core journeys as both a regular user and admin on mobile & desktop.",
    details: [
      "Verify sign-up, login, ID verification, messaging, reporting, SOS, guide application, and admin approval end-to-end.",
      "Confirm production build, lint, and deployed Firestore rules all pass cleanly.",
    ],
    files: ["LAUNCH_ROADMAP.md"],
  },
];
