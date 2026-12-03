import { useMemo, useState } from 'react';
import { Search, Loader2, Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import {
  ApplicationStatus,
  OpportunityCategory,
  OpportunityFitAnalysis,
  OpportunityItem,
  StudentProfile,
} from '../types/career';
import { CURATED_OPPORTUNITIES } from '../data/opportunities';
import { analyzeOpportunityFitApi } from '../lib/api';

interface OpportunitiesViewProps {
  profile: StudentProfile;
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
}

const CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'Hackathon',
  'Internship',
  'Fellowship',
  'Competition',
  'Workshop',
];

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'none', label: 'Not Tracked' },
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
];

export function OpportunitiesView({ profile, onUpdateProfile }: OpportunitiesViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [stageMatchOnly, setStageMatchOnly] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [fitByOppId, setFitByOppId] = useState<Record<string, OpportunityFitAnalysis>>({});
  const [error, setError] = useState<string | null>(null);

  const stageGroup = useMemo(() => {
    if (profile.stage.includes('Class 10') || profile.stage.includes('Class 12')) {
      return 'Class 10–12';
    }
    if (profile.stage.includes('Graduate')) {
      return 'Graduate';
    }
    return 'Undergraduate';
  }, [profile.stage]);

  const filtered = useMemo(() => {
    return CURATED_OPPORTUNITIES.filter((opp) => {
      if (category !== 'All' && opp.category !== category) return false;
      if (stageMatchOnly && !opp.stageScope.includes(stageGroup)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${opp.title} ${opp.organizer} ${opp.skillsRequired.join(' ')} ${opp.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, search, stageMatchOnly, stageGroup]);

  const counts = useMemo(() => {
    const map = { saved: 0, applied: 0, interview: 0, offer: 0 };
    Object.values(profile.applicationStatuses).forEach((s) => {
      if (s === 'saved') map.saved++;
      if (s === 'applied') map.applied++;
      if (s === 'interview') map.interview++;
      if (s === 'offer') map.offer++;
    });
    return map;
  }, [profile.applicationStatuses]);

  function setStatus(oppId: string, status: ApplicationStatus) {
    onUpdateProfile((prev) => ({
      ...prev,
      applicationStatuses: {
        ...prev.applicationStatuses,
        [oppId]: status,
      },
    }));
  }

  async function handleAnalyzeFit(opp: OpportunityItem) {
    setError(null);
    setAnalyzingId(opp.id);
    try {
      const analysis = await analyzeOpportunityFitApi(opp, profile);
      setFitByOppId((prev) => ({ ...prev, [opp.id]: analysis }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze opportunity fit.');
    } finally {
      setAnalyzingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Pipeline Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 05 & 07 · Unified Opportunities & Application Pipeline
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Hackathons, Internships, Fellowships & Roles
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Stop hunting across dozens of tabs. Filter verified opportunities by your stage, track deadlines in one pipeline, and get AI eligibility & pitch prep before applying.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-4 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Saved</p>
              <p className="text-lg font-semibold font-mono tabular-nums text-slate-900">{counts.saved}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Applied</p>
              <p className="text-lg font-semibold font-mono tabular-nums text-blue-700">{counts.applied}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Interview</p>
              <p className="text-lg font-semibold font-mono tabular-nums text-amber-700">{counts.interview}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Offers</p>
              <p className="text-lg font-semibold font-mono tabular-nums text-emerald-700">{counts.offer}</p>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => setStageMatchOnly((v) => !v)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                stageMatchOnly
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {stageMatchOnly ? `Matched to ${stageGroup}` : `Filter: ${stageGroup} Only`}
            </button>

            <div className="relative min-w-[230px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, skill, organizer..."
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
      </section>

      {/* Opportunities List */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900">No opportunities match your filter</p>
            <p className="text-xs text-slate-500">
              Try clearing your search or turning off the stage-only toggle.
            </p>
          </div>
        ) : (
          filtered.map((opp) => {
            const currentStatus = profile.applicationStatuses[opp.id] ?? 'none';
            const fit = fitByOppId[opp.id];
            const isAnalyzing = analyzingId === opp.id;
            const matchesStage = opp.stageScope.includes(stageGroup);

            return (
              <div key={opp.id} className="p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-800">{opp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.organizer}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-amber-700 font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        Due {opp.deadline}
                      </span>
                      {matchesStage && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Eligible for your stage
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-base font-semibold text-slate-900">{opp.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{opp.summary}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {opp.format}
                      </span>
                      <span>
                        <strong className="text-slate-800">Reward:</strong> {opp.reward}
                      </span>
                      <span>
                        <strong className="text-slate-800">Skills:</strong>{' '}
                        {opp.skillsRequired.join(' · ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-row lg:flex-col items-center lg:items-end gap-2.5 shrink-0">
                    <select
                      aria-label={`Application status for ${opp.title}`}
                      value={currentStatus}
                      onChange={(e) => setStatus(opp.id, e.target.value as ApplicationStatus)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => handleAnalyzeFit(opp)}
                      className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Checking Fit...
                        </>
                      ) : fit ? (
                        'Refresh Fit Analysis'
                      ) : (
                        'Analyze Fit & Draft Pitch'
                      )}
                    </button>
                  </div>
                </div>

                {fit && (
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-blue-700">
                        Role & Eligibility Analysis · {fit.fitLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{fit.fitSummary}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="font-semibold text-emerald-800 mb-1">Matching Strengths</p>
                        <ul className="list-disc list-inside space-y-1 text-slate-600">
                          {fit.matchingStrengths.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-amber-800 mb-1">Gaps to Close Before Applying</p>
                        <ul className="list-disc list-inside space-y-1 text-slate-600">
                          {fit.gapsToClose.map((g, idx) => (
                            <li key={idx}>{g}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80">
                      <p className="text-xs font-semibold text-slate-800 mb-1">
                        Tailored Application Pitch
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed italic">
                        "{fit.tailoredPitch}"
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
