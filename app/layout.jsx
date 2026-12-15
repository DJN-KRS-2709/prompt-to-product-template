import Link from 'next/link';
import './globals.css';
import { settings } from './config';
import ThemeToggle from './ThemeToggle';

export const metadata = {
  title: settings.productName,
  description: settings.oneLiner,
};

// Sets light or dark before the page paints, so it never flashes: the saved choice, else the device setting.
const THEME = "try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
      </head>
      <body>
        <div className="topbar"><ThemeToggle /></div>
        {children}
        <footer className="footer">
          <Link href="/privacy">Privacy</Link>
        </footer>
      </body>
    </html>
  );
}
