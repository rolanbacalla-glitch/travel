import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Spot Invite | Travel Kin",
  description: "Unlisted real-time venue hangout invite shared by a Travel Kin traveller.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LiveSpotInviteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
