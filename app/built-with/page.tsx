import { PixelOffice } from '@/components/PixelOffice';

export const metadata = { title: 'The Office · ResearchPlatform' };

export default function BuiltWithPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">The Office</h1>
        <p className="text-sm text-gray-600">
          A pixel-art office for ResearchPlatform — every recent member gets a
          desk. Click a character to see who they are.
        </p>
      </div>

      <PixelOffice />

      <p className="mt-6 text-xs text-gray-400 text-center">
        Built with Claude Code · Next.js · Django. Pixel-office concept inspired
        by the{' '}
        <a href="https://github.com/pixel-agents-hq/pixel-agents"
           target="_blank" rel="noopener noreferrer"
           className="text-orange-500 hover:underline">
          Pixel Agents
        </a>{' '}
        extension (an independent MIT-licensed project).
      </p>
    </div>
  );
}
