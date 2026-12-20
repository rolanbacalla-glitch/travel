import { BASELINE_LIVE_ITEMS, LAUNCH_ROADMAP_TASKS, ROADMAP_PHASE_META } from "@/lib/data/launchRoadmap";

export interface PrdBuildInput {
  attachedRoadmaps?: {
    name: string;
    modifiedTime?: string;
    webViewLink?: string;
    excerpt: string;
  }[];
  liveFirestoreRoadmap?: Record<string, { status: string; notes?: string }>;
  generatedDate?: string;
}

export const RECOMMENDED_GAP_AUDIT_ITEMS: {
  priority: "High" | "Medium" | "Low";
  area: string;
  item: string;
  status: "Open" | "Built";
  notes: string;
}[] = [
  {
    priority: "High",
    area: "Safety & Trust",
    item: "Persistent Block, Report & Moderation Queue (incl. Live Spots)",
    status: "Open",
    notes: "Tracked in P0 launch roadmap (p0_block_report_queue). Wire Report/Block into LiveSpotDetailDrawer and /spot/[token].",
  },
  {
    priority: "High",
    area: "Safety & Trust",
    item: "Real Phone OTP & KYC / Liveness Verification",
    status: "Open",
    notes: "Replace demo flow in /verify with accredited KYC provider + server-side isVerified write.",
  },
  {
    priority: "High",
    area: "Safety & Dead-Zone",
    item: "Unattended Server-Side SMS Escalation for Zero-Signal Venues",
    status: "Open",
    notes: "Client/viewer dead-zone check-in (Phase 1) is live; scheduled server-side SMS requires Cloud Scheduler + Twilio/SMS provider.",
  },
  {
    priority: "High",
    area: "Safety & Dead-Zone",
    item: "Low-Signal / Underground Check-In Mode + Offline Sync Queue",
    status: "Built",
    notes: "Grace buffer (+15/+20/+30m), battery snapshot, offline action queue replay, viewer-side derivation on /sos/[token], and Live Spot one-tap prefill.",
  },
  {
    priority: "Medium",
    area: "Privacy",
    item: "Hide Exact Live Spot Venue / Map Pin Until After RSVP",
    status: "Open",
    notes: "Show general area & vibe publicly; unlock exact table note/map link after RSVP or direct invite link.",
  },
  {
    priority: "Medium",
    area: "Destinations",
    item: "Solo Safety Snapshot on Destination Guides",
    status: "Open",
    notes: "Add structured night walkability, Grab availability, ATM/cash tips, phone-snatch & drink-spiking reminders, and female/LGBTQ+ comfort context.",
  },
  {
    priority: "Medium",
    area: "Admin Queue",
    item: "Fuzzy Duplicate Grouping & Sorted Pagination in /admin/requests",
    status: "Open",
    notes: "Upgrade groupDestinationRequests from exact slug to fuzzy matching for manual typo submissions, and add Firestore orderBy('createdAt', 'desc').",
  },
  {
    priority: "Medium",
    area: "Discovery & Cost",
    item: "Qualitative Spend Tier Replacing Upfront £ Costs",
    status: "Built",
    notes: "Live on homepage cards, /destinations, /destinations/[id] Trip Snapshot, Draft preview, and Live Spots.",
  },
  {
    priority: "Medium",
    area: "Discovery & Search",
    item: "Draft Preview + Nearest Curated Hubs + Typo Correction",
    status: "Built",
    notes: "Damerau-Levenshtein typo suggestions on /destinations, /guides & modal; Gemini draft preview with dual-key caching and curated hub fallback.",
  },
  {
    priority: "Low",
    area: "Copy Hygiene",
    item: "Remove Residual £ Split Prices Outside Destinations",
    status: "Open",
    notes: "lib/data.ts line 157 (£6/day fallback), app/crew/page.tsx, app/become-a-guide/page.tsx, CommunityFeed.tsx, ItineraryView.tsx, and unused budgetTip strings.",
  },
  {
    priority: "Low",
    area: "Navigation",
    item: "Wire Static Top Search Bar on /dashboard",
    status: "Open",
    notes: "Currently a placeholder input in app/dashboard/page.tsx.",
  },
  {
    priority: "Low",
    area: "Content & Launch",
    item: "Real Weekly Newsletter Signup & Solo Survival Kit PDF",
    status: "Open",
    notes: "Replace placeholder PDF in public/solo-survival-kit.pdf and connect newsletter form to Firestore or email vendor.",
  },
  {
    priority: "Low",
    area: "Offline Resilience",
    item: "Offline Cached Snapshot for Live Spot Meeting Points",
    status: "Open",
    notes: "Cache venue details + local emergency hotline per Live Spot for spotty island signal.",
  },
];

export function buildPrdMarkdown(input: PrdBuildInput = {}): string {
  const dateStr =
    input.generatedDate ||
    new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const lines: string[] = [
    "# Travel Kin — Living Product Requirements Document (PRD)",
    "",
    `**Status:** Living Source of Truth (Updated ${dateStr})`,
    "**Target Audience:** Solo travellers exploring the Philippines & Southeast Asia, Kin Local Guides, and Travel Kin Admins",
    "**Primary Market / Regulatory Lens:** UK GDPR / PECR & Philippine travel realities",
    "",
    "---",
    "",
    "## 1. Product Vision & Principles",
    "Travel Kin helps solo travellers explore confidently by combining **curated destination guidance**, **small-group spontaneity**, **vetted local guides**, and **honest, offline-resilient safety tooling**—without forcing upfront cost anxiety or high-friction verification walls while browsing.",
    "",
    "**Core Design Principles:**",
    "- **Value before cost:** Lead discovery with atmosphere, solo suitability, landmarks, and qualitative Spend Tiers (`Budget-friendly`, `Moderate`, `Higher-end`) rather than upfront prices.",
    "- **Tiered trust (no verification fatigue):** Browse destinations freely → light trust for small group participation → full ID verification for hosting and 1-on-1 messaging.",
    "- **Zero dead ends:** Unlisted searches gracefully fall back to typo correction, clearly labelled draft previews, closest curated hubs, and community Live Spots.",
    "- **Honest safety engineering:** Never fake offline/background automation. Communicate signal limitations clearly and combine pre-descent snapshots, viewer-side deadline tracking, offline action queuing, and native SMS/call fallbacks.",
    "",
    "---",
    "",
    "## 2. Implemented Features (Current Baseline)",
    "",
    "### Core Platform (Already Live)",
    ...BASELINE_LIVE_ITEMS.map((item) => `- **${item.title}:** ${item.detail}`),
    "",
    "### Recent Major Shipments",
    "- **Qualitative Spend Tier System:** Replaced upfront `£` price figures across destination discovery cards, filters, destination detail sidebars, draft previews, and Live Spots with `Budget-friendly`, `Moderate`, and `Higher-end`.",
    "- **Live Spots (\"Live Now\"):** Real-time expiring micro-group invites (eat, cafe, bar, club, cowork, activity) with bill-style clarity (`order_your_own`, `split_table`, `free_meetup`), unguessable capability URLs (`/spot/[token]`), atomic RSVP batch rules, live updates, and Local Guide host badges.",
    "- **Unlisted Destination Drafting & Admin Queue (`/admin/requests`):** Search-time draft previews powered by server-side Gemini drafting (dual-key 6h cache, honest `not_configured` handling), nearest curated hub suggestions, matching open Live Spots for signed-in users, Kin Local Guide contribution flagging, duplicate demand grouping, and atomic group promotion/dismissal.",
    "- **Spelling Typo Correction:** Zero-dependency Damerau-Levenshtein fuzzy matcher on `/destinations`, `/guides`, and `DraftDestinationModal` (catches swapped, missing, extra, and merged characters) with **Did you mean…?** prompts before drafting.",
    "- **Low-Signal / Underground Venue Check-Ins:** Dead-zone mode on `ArrivalTimerCard` with grace buffers (`+15m / +20m / +30m`), optional pre-descent battery snapshot, localStorage offline action queue with automatic replay on reconnect, viewer-side deadline derivation on `/sos/[token]` (*In Low-Signal Venue → Grace Window → Check-In Overdue*), and one-tap **Set Check-In** prefill from Live Spots.",
    "- **Google Drive PRD & Roadmap Sync (`/admin/prd`):** Admin-only workspace using Google Drive (in-memory auth token) to search existing roadmap docs and create or update this living PRD Google Doc.",
    "",
    "---",
    "",
    "## 3. Pre-Launch Roadmap (Synced from In-Repo Tracker)",
    "",
  ];

  (["P0", "P1", "P2"] as const).forEach((phase) => {
    const meta = ROADMAP_PHASE_META[phase];
    lines.push(`### ${meta.label}`);
    lines.push(`*${meta.description}*`);
    lines.push("");
    LAUNCH_ROADMAP_TASKS.filter((t) => t.phase === phase).forEach((task) => {
      const liveStatus = input.liveFirestoreRoadmap?.[task.id]?.status;
      const badge =
        liveStatus === "done"
          ? "[x]"
          : liveStatus === "in_progress"
          ? "[~]"
          : "[ ]";
      lines.push(`- ${badge} **${task.title}** — ${task.summary}`);
      if (input.liveFirestoreRoadmap?.[task.id]?.notes) {
        lines.push(`  - *Progress note:* ${input.liveFirestoreRoadmap[task.id].notes}`);
      }
    });
    lines.push("");
  });

  lines.push("---", "", "## 4. Solo Traveller Research & Gap Audit", "");
  lines.push("| Priority | Area | Recommendation | Status | Notes |");
  lines.push("| :--- | :--- | :--- | :--- | :--- |");
  RECOMMENDED_GAP_AUDIT_ITEMS.forEach((row) => {
    lines.push(
      `| ${row.priority} | ${row.area} | ${row.item} | ${row.status} | ${row.notes} |`
    );
  });
  lines.push("");

  if (input.attachedRoadmaps && input.attachedRoadmaps.length > 0) {
    lines.push("---", "", "## 5. Attached Roadmaps from Google Drive", "");
    input.attachedRoadmaps.forEach((doc) => {
      lines.push(`### ${doc.name}`);
      if (doc.modifiedTime) {
        lines.push(`*Last modified:* ${new Date(doc.modifiedTime).toLocaleDateString("en-GB")}`);
      }
      if (doc.webViewLink) {
        lines.push(`*Source link:* ${doc.webViewLink}`);
      }
      lines.push("");
      lines.push(doc.excerpt.trim() || "*(No readable text extracted from this file.)*");
      lines.push("");
    });
  } else {
    lines.push(
      "---",
      "",
      "## 5. External Roadmap References",
      "*No external Google Drive roadmap attached yet. Attach any Drive roadmap file in `/admin/prd` and update this PRD to keep everything unified.*",
      ""
    );
  }

  lines.push(
    "---",
    "",
    "## 6. Success Metrics & Progress Cadence",
    "- **Safety reliability:** Zero silent drops of `I'm Safe` / `Extend` check-ins; overdue clarity verified across normal and low-signal scenarios.",
    "- **Discovery quality:** Reduction in zero-result destination searches via typo correction, nearest curated hubs, and demand-grouped Admin Queue promotions.",
    "- **Community trust:** Real KYC + persistent Block/Report queue live before public onboarding.",
    "- **Document cadence:** Update this PRD from `/admin/prd` after each phase milestone so product, engineering, and roadmap progress stay aligned."
  );

  return lines.join("\n");
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineFormat(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

/**
 * Converts our structured PRD markdown into clean Google-Docs-friendly HTML
 * so uploaded documents open with real headings, lists, and formatted tables.
 */
export function buildPrdHtml(markdown: string): string {
  const lines = markdown.split("\n");
  const out: string[] = [
    "<!DOCTYPE html><html><head><meta charset='utf-8'></head><body style='font-family:Arial,sans-serif;color:#1e293b;line-height:1.5;'>",
  ];
  let inList = false;
  let inTable = false;

  const closeList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };
  const closeTable = () => {
    if (inTable) {
      out.push("</tbody></table>");
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      closeList();
      closeTable();
      continue;
    }

    if (line === "---") {
      closeList();
      closeTable();
      out.push("<hr style='border:none;border-top:1px solid #cbd5e1;margin:16px 0;'>");
      continue;
    }

    if (line.startsWith("|")) {
      closeList();
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) {
        continue;
      }
      if (!inTable) {
        out.push(
          "<table border='1' cellpadding='6' cellspacing='0' style='border-collapse:collapse;width:100%;font-size:12px;margin:10px 0;'><thead><tr>"
        );
        cells.forEach((c) => out.push(`<th style='background:#f1f5f9;text-align:left;'>${inlineFormat(c)}</th>`));
        out.push("</tr></thead><tbody>");
        inTable = true;
      } else {
        out.push("<tr>");
        cells.forEach((c) => out.push(`<td>${inlineFormat(c)}</td>`));
        out.push("</tr>");
      }
      continue;
    }

    closeTable();

    if (line.startsWith("### ")) {
      closeList();
      out.push(`<h3 style='color:#0f172a;margin-top:16px;'>${inlineFormat(line.slice(4))}</h3>`);
    } else if (line.startsWith("## ")) {
      closeList();
      out.push(`<h2 style='color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-top:22px;'>${inlineFormat(line.slice(3))}</h2>`);
    } else if (line.startsWith("# ")) {
      closeList();
      out.push(`<h1 style='color:#0f172a;margin-bottom:8px;'>${inlineFormat(line.slice(2))}</h1>`);
    } else if (line.startsWith("- ")) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${inlineFormat(line.slice(2))}</li>`);
    } else {
      closeList();
      out.push(`<p style='margin:6px 0;'>${inlineFormat(line)}</p>`);
    }
  }

  closeList();
  closeTable();
  out.push("</body></html>");
  return out.join("\n");
}
