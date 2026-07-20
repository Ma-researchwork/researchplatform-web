'use client';

import { useEffect, useState } from 'react';
import { getDatasets, type Dataset } from '@/lib/api';

/**
 * Datasets — a collection of recent public GEO datasets, fetched from NCBI.
 *
 * Light theme, matching the rest of the site (white, orange accents).
 * Every row is real data fetched from NCBI GEO and stored by the backend;
 * nothing here is invented. The list is "recent" datasets, not a "best of".
 */

export default function DatasetsPage() {
  const [datasets, setDatasets] = useState<Dataset[] | null>(null);

  useEffect(() => {
    getDatasets()
      .then(d => setDatasets(d.results))
      .catch(() => setDatasets([]));
  }, []);

  return (
    <div className="max-w-content mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"/>
          </svg>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Datasets</h1>
          <p className="text-sm text-gray-500">
            Recent public datasets from NCBI Gene Expression Omnibus (GEO)
          </p>
        </div>
      </div>

      <p className="text-sm text-gray-600 mt-4 mb-8 leading-relaxed">
        A collection of recent public single-cell and transcriptomics datasets,
        fetched directly from NCBI GEO — useful for exploration and analysis.
      </p>

      {/* Loading */}
      {datasets === null && (
        <div className="text-center text-sm text-gray-400 py-16">
          Loading datasets…
        </div>
      )}

      {/* Empty */}
      {datasets !== null && datasets.length === 0 && (
        <div className="max-w-lg mx-auto text-center py-14 px-6
                        rounded-xl border border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-700 font-semibold">No datasets yet</div>
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">
            Run <code className="text-orange-600 bg-orange-50 px-1 rounded">
            python manage.py sync_datasets</code> on the backend to fetch recent
            datasets from NCBI GEO.
          </p>
        </div>
      )}

      {/* Dataset cards */}
      {datasets !== null && datasets.length > 0 && (
        <div className="space-y-3">
          {datasets.map((d, i) => (
            <article
              key={d.id}
              className="group relative rounded-xl border border-gray-200 bg-white
                         hover:border-orange-300 hover:shadow-sm transition-all overflow-hidden"
            >
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-500" />
              <div className="pl-5 pr-5 py-4">
                {/* top row */}
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="text-2xs text-gray-400 tabular-nums"
                        style={{ fontFamily: 'ui-monospace, monospace' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <a href={d.geo_url} target="_blank" rel="noopener noreferrer"
                     className="text-sm font-bold text-orange-600 hover:underline"
                     style={{ fontFamily: 'ui-monospace, monospace' }}>
                    {d.accession}
                  </a>
                  {d.organism && (
                    <span className="badge bg-gray-100 text-gray-500">{d.organism}</span>
                  )}
                  {d.pmid && (
                    <a href={d.pubmed_url} target="_blank" rel="noopener noreferrer"
                       className="badge bg-violet-50 text-violet-600 hover:bg-violet-100">
                      PMID {d.pmid}
                    </a>
                  )}
                  {d.geo_date && (
                    <span className="ml-auto text-2xs text-gray-400">{d.geo_date}</span>
                  )}
                </div>

                {/* title */}
                <h2 className="text-sm font-semibold text-gray-900 leading-snug">
                  {d.title}
                </h2>

                {/* summary */}
                {d.summary && (
                  <p className="text-xs text-gray-500 mt-1.5 line-clamp-3 leading-relaxed">
                    {d.summary}
                  </p>
                )}

                {/* footer link */}
                <div className="mt-3 pt-3 border-t border-dashed border-gray-200">
                  <a href={d.geo_url} target="_blank" rel="noopener noreferrer"
                     className="text-xs text-orange-500 hover:underline">
                    View on NCBI GEO →
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {datasets !== null && datasets.length > 0 && (
        <p className="text-2xs text-gray-400 text-center mt-6">
          Data fetched from NCBI GEO · {datasets.length} datasets · source links
          go to ncbi.nlm.nih.gov
        </p>
      )}
    </div>
  );
}
