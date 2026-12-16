import type { Metadata, Viewport } from 'next';
import './globals.css';
import { JetBrains_Mono, Barlow_Condensed } from 'next/font/google';
import Navbar from './components/navbar/Navbar';
import LogoutButton from './components/LogoutButton';

export const metadata: Metadata = {
  title: 'GymLog',
  description: 'Track your workouts with GymLog.',
  applicationName: 'GymLog',
  appleWebApp: {
    title: 'GymLog',
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  themeColor: '#08090c',
};

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-text',
});

const barlow = Barlow_Condensed({
  weight: ['800'],
  variable: '--font-header',
});

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${jetbrains.variable} ${barlow.variable}`}>
      <body>
        <LogoutButton />
        <main>{children}</main>
        <Navbar />
      </body>
    </html>
  );
}
