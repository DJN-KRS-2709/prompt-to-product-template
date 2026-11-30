import Link from 'next/link';
import './globals.css';
import { settings } from './config';

export const metadata = {
  title: settings.productName,
  description: settings.oneLiner,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer className="footer">
          <Link href="/privacy">Privacy</Link>
        </footer>
      </body>
    </html>
  );
}
