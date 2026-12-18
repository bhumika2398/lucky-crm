import { Instrument_Serif, Oswald } from "next/font/google";
import "./globals.css";

const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"] });

export const metadata = {
  title: { default: "Oneclickbylucky | Event Organisers in Kothanur, Bengaluru", template: "%s | Oneclickbylucky" },
  description: "Oneclickbylucky organises weddings, ceremonies, birthdays, corporate events and décor from Kothanur, Bengaluru.",
};

// Live data (catalogue, offers) comes from the CRM database, so pages render per request.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${oswald.variable} ${instrument.variable} antialiased`}>
      <body className="flex min-h-screen flex-col overflow-x-clip bg-white font-sans text-ink">{children}</body>
    </html>
  );
}
