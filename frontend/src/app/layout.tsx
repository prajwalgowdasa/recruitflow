import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TalentScan – AI Candidate Screening",
  description:
    "AI-powered resume screening platform. Upload resumes, extract candidate data automatically, and manage your talent pipeline.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
