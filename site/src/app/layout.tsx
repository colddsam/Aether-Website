import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Sans,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#090C10",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Modular Rust Game Engine & 3D Workstation on wgpu`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Aether Engine is an MIT-licensed, modular Rust game engine and dockable desktop/WebGPU editor built on wgpu, featuring a built-in 3D Studio, tiered GPU-driven renderer, XPBD physics, spatial audio, Rhai scripting, 7-target exporter, VM test harness, and local MCP server.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Modular Rust Game Engine & 3D Workstation on wgpu`,
    description:
      "Dockable native/WebGPU editor, arena BMesh 3D Studio, tiered meshlet & ReSTIR GI renderer, XPBD physics, hot-reloadable Rhai scripting, interactive architecture workflows, and opt-in local MCP automation.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Modular Rust Game Engine on wgpu`,
    description:
      "Modular Rust 1.95+ game engine and dockable editor with integrated 3D Studio, tiered GPU-driven renderer, multi-platform export, and VM device testing.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-accent-ink"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
