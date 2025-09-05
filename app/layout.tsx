import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Providers } from "@/components/providers"
import "./globals.css"

const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
})

export const metadata: Metadata = {
  title: "Travel by Desobedientes - Viaja como tu quieres",
  description:
    "Obtén 3 opciones de viaje personalizadas en minutos. Vuelo + hotel con precio final transparente. Sin sorpresas, sin comisiones ocultas.",
  keywords: "viajes, vuelos, hoteles, paquetes de viaje, turismo, vacaciones, Travel by Desobedientes",
  authors: [{ name: "Desobedientes" }],
  creator: "Desobedientes",
  publisher: "Desobedientes",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://travel.desobedientes.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Travel by Desobedientes - Viaja como tu quieres",
    description: "Te damos 3 opciones de viaje personalizadas en minutos. Vuelo + hotel con precio final transparente.",
    url: "/",
    siteName: "Travel by Desobedientes",
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Travel by Desobedientes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Travel by Desobedientes - Viaja como tu quieres",
    description: "Obtén 3 opciones de viaje personalizadas en minutos. Vuelo + hotel con precio final transparente.",
    images: ["/og-image.jpg"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Travel by Desobedientes",
  },
    generator: 'v0.app'
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0B0B0B" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0B" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="min-h-screen bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
