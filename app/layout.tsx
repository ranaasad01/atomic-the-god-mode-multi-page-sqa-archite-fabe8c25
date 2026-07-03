import type { Metadata } from 'next';
import './globals.css';
import LocaleProvider from '@/components/LocaleProvider';
import LanguageToggle from '@/components/LanguageToggle';
import MatrixNav from '@/components/MatrixNav';

export const metadata: Metadata = {
  formatDetection: { telephone: false, date: false, email: false, address: false },
  title: 'QE Command Center',
  description: 'Quality Engineering Command Center — Production-Ready SQA Architecture',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="scanlines bg-zinc-950 text-zinc-100 min-h-screen">
        <LocaleProvider>
          <div className="matrix-grid min-h-screen">
            <MatrixNav />
            <div className="md:pl-64 min-h-screen">
              {children}
            </div>
          </div>
          <LanguageToggle />
        </LocaleProvider>
      </body>
    </html>
  );
}
