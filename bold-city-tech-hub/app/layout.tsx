import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  title: {
    default: 'Bold City Tech Hub — Your One-Stop Digital Solutions Hub',
    template: '%s | Bold City Tech Hub',
  },
  description:
    'Professional digital services including website development, graphic design, AI solutions, digital subscriptions, and more. Order online and track your project in real time.',
  keywords: ['digital services', 'website development', 'graphic design', 'AI solutions', 'tech hub'],
  openGraph: {
    type: 'website',
    siteName: 'Bold City Tech Hub',
    images: [{ url: '/og/default.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{ style: { fontFamily: 'Inter, sans-serif' } }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
