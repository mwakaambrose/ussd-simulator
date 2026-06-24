import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "USSD Simulator",
  description: "Web-based feature-phone USSD simulator and API tester",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
