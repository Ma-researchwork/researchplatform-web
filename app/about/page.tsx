import Link from 'next/link';
import { ContactCard } from '@/components/ContactCard';
import { BrandVideo } from '@/components/BrandVideo';

export default function AboutPage() {
  return (
    <div className="max-w-content mx-auto px-6 py-12">
      {/* Brand video hero */}
      <div className="mb-12">
        <BrandVideo />
      </div>

      {/* Hero */}
      <div className="mb-12">
        <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center mb-5">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/>
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">About ResearchPlatform</h1>
        <p className="text-base text-gray-600 leading-relaxed">
          We're building an open platform for scientific research — where publishing,
          peer review, and discussion are transparent, fast, and rewarded.
        </p>
      </div>

      {/* Mission */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Our mission</h2>
        <p className="text-sm text-gray-600 leading-relaxed mb-3">
          Traditional academic publishing is slow, closed, and disconnected from the people
          who do the work. Reviewers go unpaid and unrecognized. Replication is undervalued.
          Good science gets buried.
        </p>
        <p className="text-sm text-gray-600 leading-relaxed">
          ResearchPlatform takes a different approach: preprints are pulled in continuously
          from arXiv, bioRxiv, and medRxiv. Anyone can review, comment, and curate. Quality
          contributions earn points — and those points are designed to become real,
          ownable value.
        </p>
      </section>

      {/* How it works */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">How it works</h2>
        <div className="space-y-3">
          {[
            {
              title: 'Discover',
              body: 'Browse preprints across 12 research hubs. New papers are ingested automatically from arXiv, bioRxiv, and medRxiv.',
            },
            {
              title: 'Review',
              body: 'Write structured peer reviews with ratings for methods, impact, results, and discussion. Reviews are public and permissionless.',
            },
            {
              title: 'Discuss',
              body: 'Comment on papers, ask questions, point out errors. Upvotes surface the best contributions.',
            },
            {
              title: 'Earn',
              body: 'Earn points when your reviews and comments get upvoted. Points are tracked transparently and will be claimable as tokens.',
            },
          ].map((step, i) => (
            <div key={step.title} className="flex gap-4 p-4 rounded-xl border border-gray-200">
              <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 text-sm font-semibold flex items-center justify-center shrink-0">
                {i + 1}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">{step.title}</h3>
                <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data sources</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { name: 'arXiv', desc: 'Physics, math, CS, quantitative biology', cls: 'bg-red-50 text-red-600' },
            { name: 'bioRxiv', desc: 'Life sciences preprints', cls: 'bg-blue-50 text-blue-600' },
            { name: 'medRxiv', desc: 'Health sciences preprints', cls: 'bg-green-50 text-green-600' },
          ].map(s => (
            <div key={s.name} className="p-4 rounded-xl border border-gray-200">
              <span className={`badge ${s.cls} mb-2`}>{s.name}</span>
              <p className="text-xs text-gray-500 mt-1">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Connect with us */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Connect with us</h2>
        <p className="text-sm text-gray-500 mb-4">
          Follow ResearchPlatform on social channels — tap a card to open the QR code.
        </p>
        <ContactCard />
      </section>

      {/* CTA */}
      <section className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-6 text-white">
        <h2 className="text-lg font-semibold mb-1">Start contributing today</h2>
        <p className="text-sm text-orange-100 mb-4">
          Join researchers reviewing, discussing, and accelerating open science.
        </p>
        <div className="flex gap-2">
          <Link href="/signup" className="px-4 py-2 rounded-lg bg-white text-orange-600 text-sm font-semibold hover:bg-orange-50 transition-colors">
            Create account
          </Link>
          <Link href="/" className="px-4 py-2 rounded-lg border border-orange-300 text-white text-sm font-medium hover:bg-orange-400 transition-colors">
            Browse papers
          </Link>
        </div>
      </section>

      <p className="text-xs text-gray-400 mt-8 text-center">
        Built as an open-source project · Inspired by ResearchHub
      </p>
    </div>
  );
}
