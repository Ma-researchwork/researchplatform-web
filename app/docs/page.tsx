import Link from 'next/link';

export default function DocsPage() {
  return (
    <div className="max-w-content mx-auto px-6 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Documentation</h1>
      <p className="text-sm text-gray-500 mb-8">Getting started with ResearchPlatform.</p>

      <div className="space-y-6">
        {[
          {
            title: 'Browsing papers',
            body: 'The home feed shows preprints across all hubs. Use the Popular / New / Top tabs to sort, the hub list in the sidebar to filter by field, and the search bar to find specific papers.',
          },
          {
            title: 'Voting',
            body: 'Upvote papers, comments, and peer reviews you find valuable. Voting is free. Authors of upvoted content earn points — voting itself costs nothing.',
          },
          {
            title: 'Writing peer reviews',
            body: 'Open any paper and go to the Peer Reviews tab. Rate the paper on Overall, Methods, Impact, Results, and Discussion, give a recommendation, and write your assessment. Reviews are public and permissionless.',
          },
          {
            title: 'Earning points',
            body: 'You earn points when your reviews and comments get upvoted. Points are tracked in an append-only ledger you can view on the My Points page.',
          },
          {
            title: 'Publishing',
            body: 'Use the Publish button to submit a preprint, published paper, discussion post, or replication attempt. Link to the original source via DOI or external URL.',
          },
        ].map((section, i) => (
          <div key={section.title} className="border-b border-gray-100 pb-6 last:border-0">
            <h2 className="text-base font-semibold text-gray-900 mb-2">
              {i + 1}. {section.title}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">{section.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 rounded-xl bg-gray-50 border border-gray-200">
        <p className="text-sm text-gray-600">
          Need more help? <Link href="/about" className="text-orange-500 hover:underline">Read about the platform</Link>
        </p>
      </div>
    </div>
  );
}
