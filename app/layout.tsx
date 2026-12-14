import type { Metadata } from 'next';
import { Bebas_Neue, Hanken_Grotesk } from 'next/font/google';
import './globals.css';
const display = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-display' });
const sans = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-sans' });
export const metadata: Metadata = {
  title: 'Frozen in Time 4.0 | KUET Photographic Society',
  description: 'Submit your photographs to Frozen in Time 4.0, the photography competition of the KUET Photographic Society.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={`${display.variable} ${sans.variable}`}><body>{children}</body></html>);
}
