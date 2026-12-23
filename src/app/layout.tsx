import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ErpProvider } from '@/lib/store';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Astrivix Corp. | Private Executive ERP & Workspace',
  description:
    'Daylight Studio Ceramic enterprise operations workspace for Astrivix Corp. — synchronized CRM, finance, attendance, and deliverables.',
  icons: {
    icon: '/brand/astrivix-favicon.svg',
    shortcut: '/brand/astrivix-favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#eaedf2] text-[#0f172a]`}
      >
        <ErpProvider>{children}</ErpProvider>
      </body>
    </html>
  );
}
