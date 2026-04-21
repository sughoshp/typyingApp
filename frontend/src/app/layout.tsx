import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
// import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: 'TypeFlow | typing protocols',
  description: 'Brutalist Typing Practice Engine',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-6 md:px-8 md:py-12">
          {children}
        </main>
      </body>
    </html>
  );
}
