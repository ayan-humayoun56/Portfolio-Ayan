import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/lib/smoothScroll";
import { TransitionProvider } from "@/components/transition/TransitionProvider";
import { Preloader } from "@/components/hero/Preloader";
import { Footer } from "@/components/footer/Footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-serif-accent",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ayan Humayoun — AI and Software Engineer",
    template: "%s — Ayan Humayoun",
  },
  description:
    "Portfolio of Ayan Humayoun, an AI engineer and software engineer based in Karachi. Building intelligent software and the systems behind it.",
  applicationName: "Ayan Humayoun — Portfolio",
  authors: [{ name: "Ayan Humayoun" }],
  keywords: [
    "Ayan Humayoun",
    "AI engineer",
    "software engineer",
    "Karachi",
    "portfolio",
  ],
  openGraph: {
    type: "website",
    title: "Ayan Humayoun — AI and Software Engineer",
    description:
      "Portfolio of Ayan Humayoun, an AI engineer and software engineer based in Karachi.",
    siteName: "Ayan Humayoun",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${ibmPlexMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: 'try{document.documentElement.dataset.intro=sessionStorage.getItem("intro-seen")==="1"?"seen":"pending"}catch(e){document.documentElement.dataset.intro="pending"}',
          }}
        />
        <noscript><style>{"#preloader{display:none}"}</style></noscript>
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScrollProvider>
          <TransitionProvider>
            <Preloader />
            <div className="site-grain" aria-hidden="true" />
            {children}
            <Footer />
          </TransitionProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
