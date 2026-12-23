import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { QuickViewModal } from "@/components/QuickViewModal";
import { WhatsAppButton } from "@/components/WhatsAppButton";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: {
    default: "Dumboholic | Precision Sports Nutrition & Performance Supplements",
    template: "%s | Dumboholic",
  },
  description:
    "Shop lab-certified whey protein isolates, clinical pre-workouts, micronized creatine, and daily wellness essentials crafted for Indian athletes. Free shipping above ₹999.",
  keywords: [
    "Dumboholic",
    "whey protein isolate India",
    "pre workout",
    "micronized creatine",
    "sports nutrition",
    "fitness supplements",
  ],
  openGraph: {
    title: "Dumboholic | Precision Sports Nutrition",
    description: "Lab-certified sports nutrition & performance wellness. Zero compromise.",
    type: "website",
    locale: "en_IN",
    images: ["/images/logo-full.jpg"],
  },
  icons: {
    icon: [
      { url: "/images/logo-icon.jpg?v=2", type: "image/jpeg" },
    ],
    shortcut: "/images/logo-icon.jpg?v=2",
    apple: "/images/logo-icon.jpg?v=2",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${mono.variable}`}>
      <body className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F5F5F7] text-[#0A0A0A] antialiased">
        <StoreProvider>
          <Header />
          <main className="flex-1 w-full overflow-x-clip">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickViewModal />
          <WhatsAppButton />
        </StoreProvider>
      </body>
    </html>
  );
}
