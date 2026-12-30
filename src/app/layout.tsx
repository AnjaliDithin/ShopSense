import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { CmsProvider } from "@/context/CmsContext";
import { StoreShell } from "@/components/layout/StoreShell";
import { getStorefrontContent } from "@/server/store-data";
import { isAdminAuthenticated } from "@/server/auth-service";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ShopSense — Curated Modern E-Commerce",
  description:
    "Discover curated essentials, studio audio, daily carry, and architectural workspace gear built for clarity.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialStorefront = getStorefrontContent();
  const initialAuthenticated = await isAdminAuthenticated();

  return (
    <html lang="en" className={`${jakarta.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F8FAFC] text-[#0F172A]">
        <CmsProvider
          initialStorefront={initialStorefront}
          initialAuthenticated={initialAuthenticated}
        >
          <StoreProvider>
            <StoreShell>{children}</StoreShell>
          </StoreProvider>
        </CmsProvider>
      </body>
    </html>
  );
}
