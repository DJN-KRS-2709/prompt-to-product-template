import './globals.css';
import { settings } from './config';

export const metadata = {
  title: settings.productName,
  description: settings.oneLiner,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
