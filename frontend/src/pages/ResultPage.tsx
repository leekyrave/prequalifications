import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { Layout } from '../components/Layout';
import { Container } from '../components/Container';
import { EnrichmentCard } from '../components/EnrichmentCard';
import type { ProcessingResult } from '../types/refinery';
import { mockResult } from '../assets/mockResult';
import { getResult, approveResult, exportResult } from '../api/result';

const USE_MOCK = false;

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
  const [contentVisible, setContentVisible] = useState(true);
  const [approving, setApproving] = useState(false);
  const [approveError, setApproveError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (USE_MOCK) {
      const t = setTimeout(() => {
        setResult(mockResult);
        setLoading(false);
      }, 500);
      return () => clearTimeout(t);
    }

    if (!id) return;
    getResult(id)
      .then((res) => setResult(res.data))
      .catch(() => setError('Failed to load result.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleApprove() {
    if (!id) return;
    setApproving(true);
    setApproveError(null);
    try {
      const res = await approveResult(id);
      setResult((prev) =>
        prev ? { ...prev, approvedAt: res.data?.approvedAt ?? new Date().toISOString() } : prev
      );
    } catch {
      setApproveError('Failed to approve. Please try again.');
    } finally {
      setApproving(false);
    }
  }

  async function handleExport() {
    if (!id) return;
    setExporting(true);
    try {
      const res = await exportResult(id);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `result-${id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setApproveError('Failed to export.');
    } finally {
      setExporting(false);
    }
  }

  const isImage = result?.source.originalType.startsWith('image/');
  const isApproved = !!result?.approvedAt;

  return (
    <Layout>
      <Container>
        <h1 className="text-4xl font-black text-center text-slate-900 mb-2">Result</h1>

        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition mb-4"
        >
          ← Upload another file
        </button>

        {loading && <p className="text-center text-slate-400 text-sm animate-pulse">Loading...</p>}
        {error && <p className="text-center text-red-500 text-sm">{error}</p>}

        {result && (
          <div className="flex flex-col gap-6">

            {/* File metadata */}
            <div className="flex flex-wrap gap-3 text-xs text-slate-500 bg-slate-50 rounded-xl px-4 py-3 border border-slate-200">
              <span><b className="text-slate-700">{result.source.filename}</b></span>
              <span>{formatBytes(result.source.size)}</span>
              <span>{result.source.originalType}</span>
              {isApproved ? (
                <span className="text-green-600">
                  Approved: {new Date(result.approvedAt!).toLocaleDateString()}
                </span>
              ) : (
                <span className="text-red-400 font-bold">Not approved</span>
              )}
            </div>

            {/* Processing badges */}
            <div className="flex flex-wrap gap-2 items-center">
              {result.processing.piiRedacted.length > 0 ? (
                <>
                  <span className="text-xs text-slate-500">PII redacted:</span>
                  {result.processing.piiRedacted.map((token) => (
                    <span key={token} className="text-xs bg-yellow-100 text-yellow-800 border border-yellow-300 px-2 py-0.5 rounded-full font-mono">
                      [{token}]
                    </span>
                  ))}
                </>
              ) : (
                <span className="text-xs text-slate-400">No PII detected</span>
              )}
              <p className='text-slate-400'>|</p>
              {result.processing.exifStripped ? (
                <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">EXIF removed</span>
              ) : (
                <span className="text-xs text-slate-400">No EXIF</span>
              )}
              <p className='text-slate-400'>|</p>
              {result.processing.noiseRemoved ? (
                <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">Noise removed</span>
              ) : (
                <span className="text-xs text-slate-400">No noise</span>
              )}
              <p className='text-slate-400'>|</p>
              {result.processing.svgSanitized ? (
                <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">SVG sanitized</span>
              ) : (
                <span className="text-xs text-slate-400">No SVG</span>
              )}
            </div>

            {/* Content with button */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Content</p>
                <button
                  onClick={() => setContentVisible((v) => !v)}
                  className="text-xs text-slate-400 hover:text-slate-700 transition"
                >
                  {contentVisible ? '▲ Hide' : '▼ Show'}
                </button>
              </div>

              {contentVisible && (
                isImage ? (
                  <img
                    src={
                      result.content.startsWith('data:')
                        ? result.content
                        : `data:${result.source.originalType};base64,${result.content}`
                    }
                    alt={result.source.filename}
                    className="rounded-xl border border-slate-200 object-contain overflow-y-auto max-h-125 w-full"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div
                    className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 overflow-y-auto max-h-125 whitespace-pre-wrap leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: highlightPII(result.content) }}
                  />
                )
              )}
            </div>

            {/* Enrichment */}
            {result.enrichment && id && (
              <EnrichmentCard
                enrichment={result.enrichment}
                resultId={id}
                onUpdate={(updated) =>
                  setResult((prev) => prev ? { ...prev, enrichment: updated } : prev)
                }
              />
            )}

            {/* Approve + Export */}
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
              {approveError && <p className="text-xs text-red-500">{approveError}</p>}

              <div className="flex gap-3">
                <button
                  onClick={handleApprove}
                  disabled={approving || isApproved}
                  className={[
                    'flex-1 py-2 px-4 rounded-xl text-sm font-semibold transition',
                    isApproved
                      ? 'bg-green-50 text-green-700 border border-green-200 cursor-default'
                      : 'bg-slate-900 text-white hover:bg-slate-700 disabled:opacity-50',
                  ].join(' ')}
                >
                  {isApproved ? 'Approved' : approving ? 'Approving...' : 'Approve'}
                </button>

                <button
                  onClick={handleExport}
                  disabled={exporting || !isApproved}
                  title={!isApproved ? 'Approve first to export' : ''}
                  className="flex-1 py-2 px-4 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:border-slate-400 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  {exporting ? 'Exporting...' : '⬇ Export JSON'}
                </button>
              </div>

              {!isApproved && (
                <p className="text-xs text-slate-400 text-center">
                  Approve the result first to enable export
                </p>
              )}
            </div>

          </div>
        )}
      </Container>
    </Layout>
  );
}

export default ResultPage;