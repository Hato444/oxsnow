import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EmberBackground from "@/components/EmberBackground";
import WatchProvider from "@/components/watch/WatchProvider";
import WatchlistProvider from "@/components/watch/WatchlistProvider";
import LangProvider from "@/components/lang/LangProvider";
import { SITE_URL, organizationJsonLd } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Oxsnow Studio — Industrializing Basotho Stories",
    template: "%s | Oxsnow Studio",
  },
  description:
    "Oxsnow Studio is a Lesotho-based film studio crafting culturally rooted tales through high cinematic innovation. Films, VOD, production services and IP licensing.",
  keywords: [
    "Basotho film",
    "Lesotho cinema",
    "African cultural storytelling",
    "Oxsnow Studio",
    "Sesotho film",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Oxsnow Studio",
    locale: "en_LS",
    images: ["/brand/oxsnow-logo.png"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/oxsnow-logo.png"],
  },
  appleWebApp: {
    capable: true,
    title: "Oxsnow",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/brand/oxsnow-logo.png",
  },
};

export const viewport = {
  themeColor: "#101010",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="grain relative min-h-full flex flex-col bg-ink text-silver-2 font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <Script id="theme-init" strategy="beforeInteractive">
          {`try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.add('light')}catch(e){}`}
        </Script>
        <LangProvider>
          <WatchlistProvider>
            <WatchProvider>
              <EmberBackground />
              <Header />
              <main className="relative z-10 flex-1">{children}</main>
              <Footer />
            </WatchProvider>
          </WatchlistProvider>
        </LangProvider>
      </body>
    </html>
  );
}
