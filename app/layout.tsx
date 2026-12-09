import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#8B1E24',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'অব্যক্ত স্টুডিও — Obyakto Studio',
  description: 'Personal offline-first Bengali social media post and quote design studio for অব্যক্ত উপাখ্যান.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'অব্যক্ত স্টুডিও',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'অব্যক্ত স্টুডিও — Obyakto Studio',
    description: 'Personal offline-first Bengali social media post and quote design studio for অব্যক্ত উপাখ্যান.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'অব্যক্ত স্টুডিও — Obyakto Studio',
    description: 'Personal offline-first Bengali social media post and quote design studio for অব্যক্ত উপাখ্যান.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body
        className="min-h-screen bg-[#F5F1EB] text-[#171717] dark:bg-[#141312] dark:text-[#F5F1EB] antialiased selection:bg-[#8B1E24]/20 selection:text-[#8B1E24]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
