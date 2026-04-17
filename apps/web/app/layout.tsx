import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpeakBac | Coach IA pour le Grand Oral",
  description:
    "Prepare le Grand Oral du bac avec un coach IA qui analyse la voix, le rythme et la presence video.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
