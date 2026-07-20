import { Suspense } from 'react';
import { HomeFeed } from '@/components/HomeFeed';
import { HomeSplash } from '@/components/HomeSplash';

export default function HomePage() {
  return (
    <>
      <HomeSplash />
      <Suspense fallback={<div className="flex items-center justify-center py-24 text-sm text-gray-400">Loading…</div>}>
        <HomeFeed />
      </Suspense>
    </>
  );
}
