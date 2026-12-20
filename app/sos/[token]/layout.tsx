import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Safety Status | Travel Kin",
  description: "Unlisted live safety status link shared by a Travel Kin traveller.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SosBeaconLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
