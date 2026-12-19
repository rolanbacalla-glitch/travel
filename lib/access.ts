export type UserTier = "guest" | "member" | "verified" | "host" | "admin";

export interface TierPermissions {
  tier: UserTier;
  label: string;
  shortLabel: string;
  verificationLevel: "none" | "email_phone" | "id_liveness";
  canViewTrustPassport: boolean;
  canBookmark: boolean;
  canUpvote: boolean;
  canPostUpdate: boolean;
  canEditProfile: boolean;
  // ID-verified safety capabilities (UK Online Safety Act & Verified-Only Contact Policy)
  canMessage: boolean;
  canEditItinerary: boolean;
  canJoinTripSplits: boolean;
  canShareExactLocation: boolean;
  canTriggerSOS: boolean;
  canUploadMemories: boolean;
  // Approved Local Guide capability
  canHostTrips: boolean;
  // Creator / Admin unrestricted capability
  isAdmin: boolean;
}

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
      canMessage: true,
      canEditItinerary: true,
      canJoinTripSplits: true,
      canShareExactLocation: true,
      canTriggerSOS: true,
      canUploadMemories: true,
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
      canMessage: true,
      canEditItinerary: true,
      canJoinTripSplits: true,
      canShareExactLocation: true,
      canTriggerSOS: true,
      canUploadMemories: true,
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
      canMessage: true,
      canEditItinerary: true,
      canJoinTripSplits: true,
      canShareExactLocation: true,
      canTriggerSOS: true,
      canUploadMemories: true,
      canHostTrips: false,
      isAdmin: false,
    };
  }

  if (tier === "member") {
    return {
      tier: "member",
      label: "Standard Member",
      shortLabel: "Member",
      verificationLevel: "email_phone",
      canViewTrustPassport: true,
      canBookmark: true,
      canUpvote: true,
      canPostUpdate: true,
      canEditProfile: true,
      // Safety-first policy: direct messaging and trip joins require ID + live selfie check
      canMessage: false,
      canEditItinerary: false,
      canJoinTripSplits: false,
      canShareExactLocation: false,
      canTriggerSOS: false,
      canUploadMemories: false,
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
    canMessage: false,
    canEditItinerary: false,
    canJoinTripSplits: false,
    canShareExactLocation: false,
    canTriggerSOS: false,
    canUploadMemories: false,
    canHostTrips: false,
    isAdmin: false,
  };
}
