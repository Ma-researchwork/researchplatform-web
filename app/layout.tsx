import type { Metadata } from 'next';
import './globals.css';
import { TopBar } from '@/components/TopBar';
import { LeftSidebar } from '@/components/LeftSidebar';

export const metadata: Metadata = {
  title: 'ResearchPlatform',
  description: 'Open peer review for scientific research.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white">
        {/* Fixed top bar — same height as RH (56px) */}
        <TopBar />

        {/* Three-column layout below the top bar */}
        <div className="flex min-h-screen pt-14">
          {/* Left sidebar — fixed, 240px */}
          <aside className="hidden md:flex flex-col fixed top-14 left-0 h-[calc(100vh-56px)] w-[240px] border-r border-gray-200 bg-white overflow-y-auto z-40">
            <LeftSidebar />
          </aside>

          {/* Main content — offset by sidebar width */}
          <main className="flex-1 md:ml-[240px] min-w-0">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
