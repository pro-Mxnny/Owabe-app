import type { Metadata } from "next";
import "./globals.css";
import ThemeControl from "@/components/ThemeControl";

export const metadata: Metadata = {
  title: { default: "Owambe Polls — Let the party decide", template: "%s · Owambe Polls" },
  description: "Make a poll. Show the QR code. Watch the votes roll in.",
  applicationName: "Owambe Polls",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body><div className="app-entry">{children}</div><ThemeControl/></body></html>;
}
