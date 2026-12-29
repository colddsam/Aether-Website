import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
      "Dockable native/WebGPU editor, arena BMesh 3D Studio, tiered meshlet & ReSTIR GI renderer, XPBD physics, hot-reloadable Rhai scripting, VM device lab, and opt-in local MCP automation.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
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
