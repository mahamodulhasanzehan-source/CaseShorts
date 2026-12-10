import type { Metadata } from 'next';
import { Barlow_Condensed, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Shorts Case',
  description:
    'CS2-style tactical case opening game for chaotic YouTube Shorts, dank memes, and unhinged comment edits.',
  openGraph: {
    title: 'Shorts Case',
    description:
      'CS2-style tactical case opening game for chaotic YouTube Shorts, dank memes, and unhinged comment edits.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shorts Case',
    description:
      'CS2-style tactical case opening game for chaotic YouTube Shorts, dank memes, and unhinged comment edits.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${barlowCondensed.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#0B0D10] text-[#F1F5F9] antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
