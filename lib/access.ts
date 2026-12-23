export type UserTier = "guest" | "member" | "verified" | "host" | "admin";

export type VerifyReason =
  | "create_crew_trip"
  | "join_crew_trip"
  | "shared_plan_details"
  | "host_hangout"
  | "live_spot"
  | "direct_message"
  | "local_guide"
  | "general";

export interface TierPermissions {
  tier: UserTier;
  label: string;
  shortLabel: string;
  verificationLevel: "none" | "email" | "id_liveness";
  // Open to signed-in members (low-risk ideas, content, and personal safety)
  canViewTrustPassport: boolean;
  canBookmark: boolean;
  canUpvote: boolean;
  canPostUpdate: boolean; // Local Tips / Ideas ("intel")
  canEditProfile: boolean;
  canEditItinerary: boolean; // Suggesting Day Plan ideas
  canUploadMemories: boolean; // Sharing trip photos
  canTriggerSOS: boolean; // Personal emergency tools must never be KYC-gated
  // ID-verified safety capabilities (physical meetups, money splits, hosting, private 1:1 DMs)
  canHostHangouts: boolean; // Posting in-person free Hangouts ("ping")
  canJoinTripSplits: boolean; // Creating or reserving seats on peer-led Crew Trips ("drop") & adding meetup/at-cost split details
  canShareExactLocation: boolean; // Hosting or RSVPing to Live Spots
  canMessage: boolean; // Initiating / sending 1:1 Direct Messages
  canHostTrips: boolean; // Hosting peer-led crew trips, at-cost splits & free meetups (unlocked by ID check)
  // Creator / Admin unrestricted capability
  isAdmin: boolean;
}

export const VERIFY_REASON_COPY: Record<
  VerifyReason,
  { title: string; summary: string; badge: string }
> = {
  create_crew_trip: {
    badge: "Crew Event · At-Cost Peer Split",
    title: "Verify your ID to create a crew trip",
    summary:
      "Creating a peer-led boat, van, or island-hopping crew involves meeting in person and splitting costs at face value. One ~2-minute government ID + live selfie check keeps every traveller protected.",
  },
  join_crew_trip: {
    badge: "Crew Event · Reserve Seat",
    title: "Verify your ID to reserve a crew seat",
    summary:
      "Only ID-verified travellers can reserve seats on shared trips so every group member knows who is joining them.",
  },
  shared_plan_details: {
    badge: "Shared Plan · Meetup / Cost Split",
    title: "Verify your ID to add a meeting point or cost split",
    summary:
      "Saving personal stop ideas is open to every member. Publishing a meeting point or at-cost split invites others to meet in person and requires one ~2-minute ID + selfie check.",
  },
  host_hangout: {
    badge: "In-Person Hangout",
    title: "Verify your ID to host an in-person hangout",
    summary:
      "Sharing local tips and personal day plan ideas stays open to every member. Hosting a real-world meetup requires a quick ID + selfie check for physical safety.",
  },
  live_spot: {
    badge: "Live Venue Invite",
    title: "Verify your ID to host or join Live Spots",
    summary:
      "Live Spots unlock exact venue names and real-time map pins. One ~2-minute ID + live selfie check unlocks every active venue invite immediately.",
  },
  direct_message: {
    badge: "Verify Before Chat",
    title: "Verify your ID to send direct messages",
    summary:
      "Travel Kin enforces Verify Before Chat so solo travellers never receive unsolicited 1:1 messages from unverified accounts.",
  },
  local_guide: {
    badge: "ID Verified · Peer Hosting",
    title: "Verify your ID to host peer meetups & crew trips",
    summary:
      "No separate approval queue — one ~2-minute government ID + live selfie check immediately unlocks peer-led Crew Trips, at-cost boat/van splits, free Hangouts, Live Spots, and peer vouches. Commercial for-profit tours will use a separate operator add-on.",
  },
  general: {
    badge: "ID Verified",
    title: "Unlock crews, peer hosting, at-cost splits & private chat",
    summary:
      "One ~2-minute government ID + live selfie check unlocks creating/joining peer Crew Trips, adding meeting points & at-cost splits, hosting free Hangouts and Live Spots, sending 1:1 messages, and earning peer vouches. Travel Kin never stores your raw ID photo.",
  },
};

export function getTierPermissions(tier: UserTier): TierPermissions {
  if (tier === "admin") {
    return {
      tier: "admin",
      label: "Creator · Admin",
      shortLabel: "Admin",
      verificationLevel: "id_liveness",
      canViewTrustPassport: true,
      canBookmark: true,
      canUpvote: true,
      canPostUpdate: true,
      canEditProfile: true,
      canEditItinerary: true,
      canUploadMemories: true,
      canTriggerSOS: true,
      canHostHangouts: true,
      canJoinTripSplits: true,
      canShareExactLocation: true,
      canMessage: true,
      canHostTrips: true,
      isAdmin: true,
    };
  }

  if (tier === "host" || tier === "verified") {
    return {
      tier: "verified",
      label: "ID Verified",
      shortLabel: "ID Verified",
      verificationLevel: "id_liveness",
      canViewTrustPassport: true,
      canBookmark: true,
      canUpvote: true,
      canPostUpdate: true,
      canEditProfile: true,
      canEditItinerary: true,
      canUploadMemories: true,
      canTriggerSOS: true,
      canHostHangouts: true,
      canJoinTripSplits: true,
      canShareExactLocation: true,
      canMessage: true,
      canHostTrips: true,
      isAdmin: false,
    };
  }

  if (tier === "member") {
    return {
      tier: "member",
      label: "Standard Member",
      shortLabel: "Member",
      verificationLevel: "email",
      // Tier 1 (Signed-In): low-risk ideas, travel tips, photos, and personal emergency tools stay open
      canViewTrustPassport: true,
      canBookmark: true,
      canUpvote: true,
      canPostUpdate: true,
      canEditProfile: true,
      canEditItinerary: true,
      canUploadMemories: true,
      canTriggerSOS: true,
      // Tier 3 (ID + Liveness): required strictly for in-person meetups, cost splits, exact pins & 1:1 DMs
      canHostHangouts: false,
      canJoinTripSplits: false,
      canShareExactLocation: false,
      canMessage: false,
      canHostTrips: false,
      isAdmin: false,
    };
  }

  return {
    tier: "guest",
    label: "Guest Preview",
    shortLabel: "Guest",
    verificationLevel: "none",
    canViewTrustPassport: true,
    canBookmark: false,
    canUpvote: false,
    canPostUpdate: false,
    canEditProfile: false,
    canEditItinerary: false,
    canUploadMemories: false,
    canTriggerSOS: false,
    canHostHangouts: false,
    canJoinTripSplits: false,
    canShareExactLocation: false,
    canMessage: false,
    canHostTrips: false,
    isAdmin: false,
  };
}
