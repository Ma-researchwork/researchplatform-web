'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_MAIN = [
  { href: '/',       label: 'Home',     icon: 'home' },
  { href: '/submit', label: 'Publish',  icon: 'publish' },
  { href: '/points', label: 'Earn',     icon: 'earn' },
];

const NAV_WORKSPACE = [
  { href: '/journal',  label: 'Journal',  icon: 'journal' },
  { href: '/notebook', label: 'Notebook', icon: 'notebook' },
];

const NAV_HUBS = [
  { href: '/?hub=machine-learning',      label: 'Machine Learning' },
  { href: '/?hub=neuroscience',          label: 'Neuroscience' },
  { href: '/?hub=computational-biology', label: 'Computational Biology' },
  { href: '/?hub=public-health',         label: 'Public Health' },
  { href: '/?hub=physics',               label: 'Physics' },
  { href: '/?hub=chemistry',             label: 'Chemistry' },
  { href: '/?hub=economics',             label: 'Economics' },
  { href: '/?hub=mathematics',           label: 'Mathematics' },
  { href: '/?hub=psychology',            label: 'Psychology' },
  { href: '/?hub=climate-science',       label: 'Climate Science' },
  { href: '/?hub=methodology',           label: 'Methodology' },
  { href: '/?hub=replications',          label: 'Replications' },
];

export function LeftSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname.startsWith(href.split('?')[0]);

  return (
    <div className="flex flex-col h-full">
      {/* Main nav */}
      <div className="py-3 px-2">
        {NAV_MAIN.map(item => (
          <Link key={item.href} href={item.href}
            className={`nav-item ${isActive(item.href) ? 'active' : ''}`}>
            <NavIcon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>

      <div className="border-t border-gray-100 py-3 px-2">
        <p className="px-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Hubs</p>
        {NAV_HUBS.map(item => (
          <Link key={item.href} href={item.href}
            className={`nav-item ${isActive(item.href) && pathname + (typeof window !== 'undefined' ? window.location.search : '') === item.href ? 'active' : ''}`}>
            <span className="w-4 h-4 shrink-0 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
            </span>
            <span className="truncate">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Workspace — Journal & Notebook */}
      <div className="border-t border-gray-100 py-3 px-2">
        <p className="px-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Workspace</p>
        {NAV_WORKSPACE.map(item => (
          <Link key={item.href} href={item.href}
            className={`nav-item ${isActive(item.href) ? 'active' : ''}`}>
            <NavIcon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Bottom — footer links + social icons */}
      <div className="mt-auto border-t border-gray-100 px-3 py-4 space-y-3">
        {/* Footer text links */}
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {[
            { href: '/about',   label: 'About' },
            { href: '/built-with', label: 'The Office' },
            { href: '/docs',    label: 'Docs' },
            { href: '/terms',   label: 'Terms' },
            { href: '/privacy', label: 'Privacy' },
          ].map(l => (
            <Link key={l.label} href={l.href}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        {/* Social icons */}
        <div className="flex items-center gap-2">
          <SocialLink href="https://github.com" label="GitHub">
            {/* GitHub */}
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
            </svg>
          </SocialLink>
          <SocialLink href="https://x.com/thccoinsold" label="X / Twitter">
            {/* X */}
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </SocialLink>
          <SocialLink href="https://discord.com/invite/SmkuTbhU2D" label="Discord">
            {/* Discord */}
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
            </svg>
          </SocialLink>
        </div>
      </div>
    </div>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" aria-label={label}
      className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
      {children}
    </a>
  );
}

function NavIcon({ name }: { name: string }) {
  const icons: Record<string, JSX.Element> = {
    home: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
      </svg>
    ),
    publish: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
      </svg>
    ),
    earn: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
    ),
    journal: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
      </svg>
    ),
    notebook: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
      </svg>
    ),
  };
  return icons[name] || null;
}
