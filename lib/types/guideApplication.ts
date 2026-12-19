export type GuideApplicationStatus = "pending" | "needs_changes" | "approved" | "rejected";
export type GuideExperienceType = "free_meetup" | "paid_tour";

export interface GuideApplicationRecord {
  id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  destination: string;
  timeInDestination: string;
  bio: string;
  languages: string[];
  experienceType: GuideExperienceType;
  hasPermitsOrInsurance: boolean;
  licenseNote?: string;
  introVideoUrl?: string;
  codeOfConductAccepted: boolean;
  sampleMeetupTitle: string;
  sampleMeetingPoint: string;
  sampleGroupCap: number;
  sampleDuration: string;
  sampleCostLabel: string;
  sampleSafetyNote: string;
  status: GuideApplicationStatus;
  reviewerNotes?: string;
  createdAt?: any;
  updatedAt?: any;
}
