import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

import { Layout } from '../components/Layout';
import { Container } from '../components/Container';
import { EnrichmentCard } from '../components/EnrichmentCard';
import type { ProcessingResult } from '../types/refinery';
import { mockResult } from '../assets/mockResult';

const USE_MOCK = true;

function highlightPII(text: string): string {
  return text.replace(
    /\[(EMAIL|PHONE|NAME|IP|SECRET|ADDRESS)\]/g,
    '<mark class="bg-yellow-300 text-black rounded px-1 font-mono text-xs">$&</mark>'
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (USE_MOCK) {
      const t = setTimeout(() => {
        setResult(mockResult);
        setLoading(false);
      }, 500);
      return () => clearTimeout(t);
    }

    if (!id) return;
    axios
      .get<ProcessingResult>(`/api/result/${id}`)
      .then((res) => setResult(res.data))
      .catch(() => setError('Failed to load result.'))
      .finally(() => setLoading(false));
  }, [id]);

  const isImage = result?.source.originalType.startsWith('image/');

  return (
    <Layout>
      <Container>
        <h1 className="text-4xl font-black text-center text-slate-900 mb-2">Result</h1>

        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition mb-4"
        >
          ← Upload another file
        </button>

        {loading && (
          <p className="text-center text-slate-400 text-sm animate-pulse">Loading...</p>
        )}
        {error && (
          <p className="text-center text-red-500 text-sm">{error}</p>
        )}

        {result && (
          <div className="flex flex-col gap-6">

            {/* File metadata */}
            <div className="flex flex-wrap gap-3 text-xs text-slate-500 bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
              <span> <b className="text-slate-700">{result.source.filename}</b></span>
              <span> {formatBytes(result.source.size)}</span>
              <span> {result.source.originalType}</span>
              {result.approvedAt ? (
                <span> Approved: {new Date(result.approvedAt).toLocaleDateString()}</span>
              ) : (
                <span className="text-slate-400"> Not approved</span>
              )}
            </div>

            {/* Processing badges */}
            <div className="flex flex-wrap gap-2 items-center">
              {result.processing.piiRedacted.length > 0 ? (
                <>
                  <span className="text-xs text-slate-500">PII redacted:</span>
                  {result.processing.piiRedacted.map((token) => (
                    <span
                      key={token}
                      className="text-xs bg-yellow-100 text-yellow-800 border border-yellow-300 px-2 py-0.5 rounded-full font-mono"
                    >
                      [{token}]
                    </span>
                  ))}
                </>
              ) : (
                <span className="text-xs text-slate-400">No PII detected</span>
              )}
              {result.processing.exifStripped && (
                <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">EXIF removed</span>
              )}
              {result.processing.noiseRemoved && (
                <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">Noise removed</span>
              )}
              {result.processing.svgSanitized && (
                <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">SVG sanitized</span>
              )}
            </div>

            {/* Content */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                Content
              </p>
              {isImage ? (
                <img
                  src={
                    result.content.startsWith('data:')
                      ? result.content
                      : `data:${result.source.originalType};base64,${result.content}`
                  }
                  alt={result.source.filename}
                  className="rounded-xl border border-slate-200 object-contain max-h-500px w-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <div
                  className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: highlightPII(result.content) }}
                />
              )}
            </div>

            {/* Enrichment */}
            {result.enrichment && <EnrichmentCard enrichment={result.enrichment} />}
          </div>
        )}
      </Container>
    </Layout>
  );
}

export default ResultPage;