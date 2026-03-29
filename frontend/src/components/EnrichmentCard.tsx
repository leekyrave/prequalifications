import { useState } from 'react';
import type { ProcessingResult } from '../types/refinery';
import { updateResult } from '../api/result';

interface Props {
  enrichment: NonNullable<ProcessingResult['enrichment']>;
  resultId: string;
  onUpdate?: (updated: NonNullable<ProcessingResult['enrichment']>) => void;
}

export function EnrichmentCard({ enrichment, resultId, onUpdate }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [summary, setSummary] = useState(enrichment.summary ?? '');
  const [topicsRaw, setTopicsRaw] = useState(enrichment.topics?.join(', ') ?? '');
  const [entitiesRaw, setEntitiesRaw] = useState(enrichment.keyEntities?.join(', ') ?? '');
  const [language, setLanguage] = useState(enrichment.language ?? '');

  const { documentType } = enrichment;

  const LANGUAGE_OPTIONS = ['ua', 'pl', 'en', 'de', 'fr', 'ru'];

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      const updated = {
        ...enrichment,
        summary,
        language,
        topics: topicsRaw.split(',').map((s) => s.trim()).filter(Boolean),
        keyEntities: entitiesRaw.split(',').map((s) => s.trim()).filter(Boolean),
      };
      await updateResult(resultId, { enrichment: updated });
      onUpdate?.(updated);
      setIsEditing(false);
    } catch {
      setSaveError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setSummary(enrichment.summary ?? '');
    setTopicsRaw(enrichment.topics?.join(', ') ?? '');
    setEntitiesRaw(enrichment.keyEntities?.join(', ') ?? '');
    setLanguage(enrichment.language ?? '');
    setIsEditing(false);
    setSaveError(null);
  }

  const currentTopics = topicsRaw.split(',').map((s) => s.trim()).filter(Boolean);
  const currentEntities = entitiesRaw.split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div className="border border-slate-200 rounded-xl p-6 bg-white shadow-sm flex flex-col gap-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Enrichment</h2>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-3 py-1 transition hover:border-slate-400"
          >
          Edit
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              disabled={saving}
              className="text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-3 py-1 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="text-xs bg-slate-900 text-white rounded-lg px-3 py-1 hover:bg-slate-700 disabled:opacity-50 transition"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {saveError && (
        <p className="text-xs text-red-500">{saveError}</p>
      )}

      {/* Summary */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Summary</p>
        {isEditing ? (
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400 resize-none"
          />
        ) : (
          <p className="text-sm text-slate-700 leading-relaxed">{summary || '—'}</p>
        )}
      </div>

      {/* Language */}
      <div className="flex gap-6 flex-wrap">
        {documentType && (
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Type</p>
            <span className="inline-block text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full capitalize">
              {documentType}
            </span>
          </div>
        )}
        {language !== undefined && (
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Language</p>
            {isEditing ? (
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2 py-1 text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-slate-400 uppercase cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang} className="uppercase">
                    {lang.toUpperCase()}
                  </option>
                ))}
                {language && !LANGUAGE_OPTIONS.includes(language) && (
                  <option value={language}>{language.toUpperCase()}</option>
                )}
              </select>
            ) : (
              <span className="inline-block text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full uppercase">
                {language || '—'}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Topics */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Topics</p>
        {isEditing ? (
          <div>
            <input
              value={topicsRaw}
              onChange={(e) => setTopicsRaw(e.target.value)}
              placeholder="baseball, sports, outdoors"
              className="text-slate-700 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <p className="text-xs text-slate-400 mt-1">Separate with commas</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {currentTopics.map((t) => (
                <span key={t} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                  {t}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {currentTopics.length > 0
              ? currentTopics.map((topic) => (
                  <span key={topic} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                    {topic}
                  </span>
                ))
              : <span className="text-xs text-slate-400">—</span>
            }
          </div>
        )}
      </div>

      {/* Key Entities */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Key Entities</p>
        {isEditing ? (
          <div>
            <input
              value={entitiesRaw}
              onChange={(e) => setEntitiesRaw(e.target.value)}
              placeholder="baseball, grass"
              className="text-slate-700 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
            <p className="text-xs text-slate-400 mt-1">Separate with commas</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {currentEntities.map((e) => (
                <span key={e} className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                  {e}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {currentEntities.length > 0
              ? currentEntities.map((entity) => (
                  <span key={entity} className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                    {entity}
                  </span>
                ))
              : <span className="text-xs text-slate-400">—</span>
            }
          </div>
        )}
      </div>
    </div>
  );
}