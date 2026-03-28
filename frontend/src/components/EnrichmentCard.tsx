import type { ProcessingResult } from '../types/refinery';

interface Props {
  enrichment: NonNullable<ProcessingResult['enrichment']>;
}

export function EnrichmentCard({ enrichment }: Props) {
  const { summary, documentType, language, topics, keyEntities } = enrichment;

  return (
    <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-sm flex flex-col gap-4">
      <h2 className="text-lg font-bold text-slate-800">Enrichment</h2>

      {summary && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Summary</p>
          <p className="text-sm text-slate-700 leading-relaxed">{summary}</p>
        </div>
      )}

      <div className="flex gap-6 flex-wrap">
        {documentType && (
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Type</p>
            <span className="inline-block text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full capitalize">
              {documentType}
            </span>
          </div>
        )}
        {language && (
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Language</p>
            <span className="inline-block text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full uppercase">
              {language}
            </span>
          </div>
        )}
      </div>

      {topics?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Topics</p>
          <div className="flex flex-wrap gap-1.5">
            {topics.map((topic) => (
              <span
                key={topic}
                className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      )}

      {keyEntities?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
            Key Entities
          </p>
          <div className="flex flex-wrap gap-1.5">
            {keyEntities.map((entity) => (
              <span
                key={entity}
                className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full"
              >
                {entity}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}