import { useState } from 'react';
import { ArrowRight, Compass, Loader2, Check, BookOpen } from 'lucide-react';
import { CareerOption, DiscoveryResult, StudentProfile, StudentStage } from '../types/career';
import { STREAM_EXPLORER_GUIDES } from '../data/opportunities';
import { discoverCareersApi } from '../lib/api';

interface DiscoveryViewProps {
  profile: StudentProfile;
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
  onAdoptCareer: (career: CareerOption) => Promise<void>;
}

const STAGES: StudentStage[] = [
  'Class 10 (Completed)',
  'Class 12 / Intermediate',
  'Undergraduate (Year 1–2)',
  'Undergraduate (Year 3–4)',
  'Graduate / Job Seeker',
];

const INTEREST_OPTIONS = [
  'Logic Puzzles',
  'Building Apps & Websites',
  'AI & Data Patterns',
  'Visual & UI Design',
  'Game Mechanics',
  'Finance & Markets',
  'Healthcare & Biotech',
  'Robotics & Hardware',
  'Teaching & Communication',
];

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Computer Science / IT',
  'Physics',
  'Biology',
  'Economics & Business',
  'Visual Art & Design',
  'Psychology / Writing',
];

export function DiscoveryView({ profile, onUpdateProfile, onAdoptCareer }: DiscoveryViewProps) {
  const [stage, setStage] = useState<StudentStage>(profile.stage);
  const [confusion, setConfusion] = useState(profile.confusionStatement);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [subjects, setSubjects] = useState<string[]>(profile.subjects);
  const [workStyle, setWorkStyle] = useState(profile.workStyle);
  const [loading, setLoading] = useState(false);
  const [adoptingId, setAdoptingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showStreams, setShowStreams] = useState(
    profile.stage === 'Class 10 (Completed)' || profile.stage === 'Class 12 / Intermediate'
  );
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const toggleItem = (list: string[], setter: (next: string[]) => void, item: string) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  async function handleRunDiscovery(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result: DiscoveryResult = await discoverCareersApi({
        stage,
        confusion,
        interests,
        subjects,
        workStyle,
      });
      onUpdateProfile((prev) => ({
        ...prev,
        stage,
        confusionStatement: confusion,
        interests,
        subjects,
        workStyle,
        discovery: result,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not run career discovery.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectCareer(career: CareerOption) {
    setError(null);
    setAdoptingId(career.id);
    try {
      await onAdoptCareer(career);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build roadmap for selected career.');
    } finally {
      setAdoptingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Context Split Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-blue-700 tracking-tight">
              Block 01 · Career & Stream Discovery
            </p>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Turn open-ended confusion into concrete career pathways
            </h1>
            <p className="text-sm lg:text-base text-slate-600 leading-relaxed max-w-2xl">
              Share your current education stage, favorite subjects, and whatever feels unclear right now. Compass maps your curiosity into realistic streams, degrees, and emerging roles.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs text-slate-500">
            <span>Stage: <strong className="text-slate-800 font-medium">{profile.stage}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Current Target: <strong className="text-slate-800 font-medium">{profile.targetCareer}</strong></span>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[200px] bg-slate-100">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/career_onboarding_hero_1796290972213.jpg"
              alt="Focused student study desk with notebook and laptop by sunlit window"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-slate-500 bg-slate-100">
              <Compass className="w-8 h-8 mb-2 text-slate-400" />
              <span className="text-xs font-medium">Career Exploration Studio</span>
            </div>
          )}
        </div>
      </section>

      {/* Assessment Form */}
      <form
        onSubmit={handleRunDiscovery}
        className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Interest, Aptitude & Stage Assessment
            </h2>
            <p className="text-sm text-slate-500">
              Be honest about what excites or confuses you—there are no wrong answers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowStreams((v) => !v)}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {showStreams ? 'Hide Class 10–12 Stream Guide' : 'Explore Class 10–12 Streams'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="stage-select" className="block text-sm font-medium text-slate-800">
              Current Academic Stage
            </label>
            <select
              id="stage-select"
              value={stage}
              onChange={(e) => setStage(e.target.value as StudentStage)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="work-style" className="block text-sm font-medium text-slate-800">
              How do you enjoy working or learning?
            </label>
            <input
              id="work-style"
              type="text"
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              placeholder="e.g., Hands-on building, visual research, solving math problems..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-800">
            Topics & Activities You Gravitate Toward
          </span>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => {
              const active = interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(interests, setInterests, item)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-800">
            Subjects You Enjoy or Feel Curious About
          </span>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_OPTIONS.map((item) => {
              const active = subjects.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(subjects, setSubjects, item)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="confusion-input" className="block text-sm font-medium text-slate-800">
            In your own words, what feels unclear right now?
          </label>
          <textarea
            id="confusion-input"
            rows={3}
            value={confusion}
            onChange={(e) => setConfusion(e.target.value)}
            placeholder="e.g., I just finished Class 10 and don't know whether to choose PCM, Commerce, or Design, or what skills to start learning..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none leading-relaxed"
          />
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-500">
            Generates 3 tailored career pathways, stream/degree guidance, and starter actions.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Profile...
              </>
            ) : (
              <>
                Analyze & Recommend Careers
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Post-Class 10 / 12 Stream Explorer */}
      {showStreams && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              After Class 10 & Intermediate: Stream & Degree Explorer
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Compare how Class 11–12 streams connect to modern college degrees and emerging careers.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {STREAM_EXPLORER_GUIDES.map((guide) => (
              <div
                key={guide.stream}
                className="p-5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <h3 className="text-base font-semibold text-slate-900">{guide.stream}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{guide.bestFor}</p>
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-800">Degrees: </span>
                    {guide.degrees.join(' · ')}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Emerging Roles: </span>
                    {guide.emergingCareers.join(' · ')}
                  </div>
                </div>
                <p className="text-xs text-blue-700 font-medium pt-1">{guide.keepDoorsOpen}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* AI Discovery Results */}
      {profile.discovery && (
        <section className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Personalized Career Diagnosis
            </h2>
            <p className="text-sm lg:text-base text-slate-700 leading-relaxed">
              {profile.discovery.summaryDiagnosis}
            </p>
            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Stream & Degree Guidance
              </p>
              <p className="text-sm text-slate-800 leading-relaxed">
                {profile.discovery.recommendedStreamOrDegree}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {profile.discovery.careers.map((career) => {
              const isActive = profile.targetCareer === career.title;
              const isBusy = adoptingId === career.id;
              return (
                <div
                  key={career.id}
                  className={`bg-white rounded-xl p-6 flex flex-col justify-between gap-5 border transition-colors ${
                    isActive ? 'border-blue-600 ring-1 ring-blue-600' : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-900">{career.title}</h3>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 shrink-0">
                          <Check className="w-3.5 h-3.5" /> Active Goal
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{career.tagline}</p>

                    <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      <p>
                        <strong className="text-slate-800">Why it fits:</strong> {career.fitReason}
                      </p>
                      <p>
                        <strong className="text-slate-800">Pathway:</strong> {career.streamOrDegreePath}
                      </p>
                      <p>
                        <strong className="text-slate-800">Outlook:</strong> {career.demandOutlook}
                      </p>
                      <p>
                        <strong className="text-slate-800">Starter Skills:</strong>{' '}
                        {career.starterSkills.join(' · ')}
                      </p>
                    </div>

                    <div className="pt-2">
                      <p className="text-xs font-semibold text-slate-800 mb-1.5">First 3 Steps</p>
                      <ol className="space-y-1 text-xs text-slate-600 list-decimal list-inside">
                        {career.firstThreeActions.map((step, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSelectCareer(career)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Building Roadmap...
                      </>
                    ) : isActive ? (
                      'Rebuild Roadmap for This Path'
                    ) : (
                      'Choose Path & Build Roadmap'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
