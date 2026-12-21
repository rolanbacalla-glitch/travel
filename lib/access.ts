export type UserTier = "guest" | "member" | "verified" | "host" | "admin";

export type VerifyReason =
  | "create_crew_trip"
  | "join_crew_trip"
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
  // ID-verified safety capabilities (physical meetups, money splits, private 1:1 DMs)
  canHostHangouts: boolean; // Posting in-person Hangouts ("ping")
  canJoinTripSplits: boolean; // Creating or reserving seats on Crew Events ("drop")
  canShareExactLocation: boolean; // Hosting or RSVPing to Live Spots
  canMessage: boolean; // Initiating / sending 1:1 Direct Messages
  // Approved Local Guide capability
  canHostTrips: boolean;
  // Creator / Admin unrestricted capability
  isAdmin: boolean;
}

export const VERIFY_REASON_COPY: Record<
  VerifyReason,
  { title: string; summary: string; badge: string }
> = {
  create_crew_trip: {
    badge: "Crew Event · Cost Split",
    title: "Verify your ID to create a crew trip",
    summary:
      "Creating a shared boat, van, or island-hopping crew involves meeting in person and splitting costs. One quick government ID + selfie check keeps every traveller protected.",
  },
  join_crew_trip: {
    badge: "Crew Event · Reserve Seat",
    title: "Verify your ID to reserve a crew seat",
    summary:
      "Only ID-verified travellers can reserve seats on shared trips so every group member knows who is joining them.",
  },
  host_hangout: {
    badge: "In-Person Hangout",
    title: "Verify your ID to host an in-person hangout",
    summary:
      "Sharing local tips and day plan ideas stays open to every member. Hosting a real-world meetup requires a quick ID + selfie check for physical safety.",
  },
  live_spot: {
    badge: "Live Venue Invite",
    title: "Verify your ID to host or join Live Spots",
    summary:
      "Live Spots unlock exact venue names and real-time map pins. We require ID verification before sharing or unlocking exact meetup locations.",
  },
  direct_message: {
    badge: "Verify Before Chat",
    title: "Verify your ID to send direct messages",
    summary:
      "Travel Kin enforces Verify Before Chat so solo travellers never receive unsolicited 1:1 messages from unverified accounts.",
  },
  local_guide: {
    badge: "Local Guide Application",
    title: "Verify your ID before applying as a Local Guide",
    summary:
      "Local Guides lead small-group meetups and experiences. Complete ID verification first, then submit your guide profile for admin review.",
  },
  general: {
    badge: "Verified Member",
    title: "Unlock meetups, crew splits, and private chat",
    summary:
      "One 2-minute government ID + live selfie check unlocks creating crew trips, hosting hangouts, Live Spots, and 1:1 messaging. Travel Kin never stores your raw ID photo.",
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

  if (tier === "host") {
    return {
      tier: "host",
      label: "Local Guide",
      shortLabel: "Local Guide",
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

  if (tier === "verified") {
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
      canHostTrips: false,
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
