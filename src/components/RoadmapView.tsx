import { useState } from 'react';
import { CheckSquare, Square, Loader2, RefreshCw, ArrowUpRight, BookOpen, Code2 } from 'lucide-react';
import { SkillChallenge, SkillChallengeEvaluation, StudentProfile } from '../types/career';
import { evaluateSkillChallengeApi, generateRoadmapApi, generateSkillChallengeApi } from '../lib/api';

interface RoadmapViewProps {
  profile: StudentProfile;
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
}

export function RoadmapView({ profile, onUpdateProfile }: RoadmapViewProps) {
  const [targetCareerInput, setTargetCareerInput] = useState(profile.targetCareer);
  const [weeklyHours, setWeeklyHours] = useState(profile.weeklyHours);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeSubView, setActiveSubView] = useState<'roadmap' | 'skills'>('roadmap');
  const [skillFilter, setSkillFilter] = useState<'all' | 'gap' | 'mastered'>('all');
  const [activeChallengeSkillId, setActiveChallengeSkillId] = useState<string | null>(null);
  const [challengeLoadingId, setChallengeLoadingId] = useState<string | null>(null);
  const [challengesBySkill, setChallengesBySkill] = useState<Record<string, SkillChallenge>>({});
  const [answersBySkill, setAnswersBySkill] = useState<Record<string, string>>({});
  const [evalLoadingId, setEvalLoadingId] = useState<string | null>(null);
  const [evalBySkill, setEvalBySkill] = useState<Record<string, SkillChallengeEvaluation>>({});

  const allMilestones = profile.phases.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const masteredSkillsCount = profile.skills.filter((s) => s.mastered).length;

  async function handleRebuildRoadmap(e: React.FormEvent) {
    e.preventDefault();
    if (!targetCareerInput.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const data = await generateRoadmapApi({
        targetCareer: targetCareerInput.trim(),
        stage: profile.stage,
        currentSkills: profile.currentSkills,
        weeklyHours,
      });
      onUpdateProfile((prev) => ({
        ...prev,
        targetCareer: targetCareerInput.trim(),
        weeklyHours,
        roadmapSummary: data.roadmapSummary,
        phases: data.phases.map((phase) => ({
          ...phase,
          milestones: phase.milestones.map((m) => ({ ...m, completed: false })),
        })),
        skills: data.skills.map((s) => ({
          ...s,
          mastered: prev.currentSkills.some(
            (cs) => cs.toLowerCase() === s.name.toLowerCase()
          ),
        })),
        alternativePaths: data.alternativePaths,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate roadmap.');
    } finally {
      setLoading(false);
    }
  }

  function toggleMilestone(phaseId: string, milestoneId: string) {
    onUpdateProfile((prev) => ({
      ...prev,
      phases: prev.phases.map((p) =>
        p.id === phaseId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : p
      ),
    }));
  }

  function toggleSkillMastery(skillId: string) {
    onUpdateProfile((prev) => {
      const target = prev.skills.find((s) => s.id === skillId);
      const nextMastered = !target?.mastered;
      const updatedSkills = prev.skills.map((s) =>
        s.id === skillId ? { ...s, mastered: nextMastered } : s
      );
      const nextCurrentSkills =
        target && nextMastered && !prev.currentSkills.includes(target.name)
          ? [...prev.currentSkills, target.name]
          : prev.currentSkills;
      return {
        ...prev,
        skills: updatedSkills,
        currentSkills: nextCurrentSkills,
      };
    });
  }

  const filteredSkills = profile.skills.filter((s) => {
    if (skillFilter === 'gap') return !s.mastered;
    if (skillFilter === 'mastered') return Boolean(s.mastered);
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Goal Customizer */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 02 & 03 · Career Roadmap & Skill-Gap Learning Plan
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              {profile.targetCareer}
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
              {profile.roadmapSummary || 'Generate a structured milestone roadmap and daily skill plan tailored to your education stage.'}
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Milestones Done</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-slate-900">
                {completedCount}/{allMilestones.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Skills Mastered</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-slate-900">
                {masteredSkillsCount}/{profile.skills.length}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleRebuildRoadmap}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4 border-t border-slate-100 items-end"
        >
          <div className="md:col-span-6 space-y-1">
            <label htmlFor="target-career-input" className="block text-xs font-medium text-slate-700">
              Target Career Goal
            </label>
            <input
              id="target-career-input"
              type="text"
              value={targetCareerInput}
              onChange={(e) => setTargetCareerInput(e.target.value)}
              placeholder="e.g., Applied AI Engineer, Product Designer, FinTech Analyst"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="md:col-span-3 space-y-1">
            <label htmlFor="weekly-hours-input" className="block text-xs font-medium text-slate-700">
              Study Hours / Week
            </label>
            <input
              id="weekly-hours-input"
              type="number"
              min={2}
              max={40}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value) || 8)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Regenerate Roadmap
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
      </section>

      {/* Segmented View Toggle */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveSubView('roadmap')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeSubView === 'roadmap'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Milestone Roadmap ({profile.phases.length} Phases)
          </button>
          <button
            type="button"
            onClick={() => setActiveSubView('skills')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeSubView === 'skills'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Skill-Gap & Daily Learning ({profile.skills.length})
          </button>
        </div>

        {activeSubView === 'skills' && (
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['all', 'gap', 'mastered'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSkillFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  skillFilter === f
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f === 'all' ? 'All Skills' : f === 'gap' ? 'Skill Gaps' : 'Mastered'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Roadmap Phases */}
      {activeSubView === 'roadmap' ? (
        <div className="space-y-5">
          {profile.phases.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <p className="text-sm font-medium text-slate-800">No roadmap generated yet</p>
              <p className="text-xs text-slate-500">
                Enter your target career above and click Regenerate Roadmap to create your step-by-step plan.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {profile.phases.map((phase) => {
                const phaseDone = phase.milestones.filter((m) => m.completed).length;
                return (
                  <div
                    key={phase.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-mono tabular-nums text-slate-500">
                          {phase.timeframe}
                        </p>
                        <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                          {phase.phaseTitle}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1">{phase.focus}</p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                        {phaseDone}/{phase.milestones.length} done
                      </span>
                    </div>

                    <ul className="divide-y divide-slate-100">
                      {phase.milestones.map((m) => (
                        <li key={m.id} className="py-3 first:pt-0 last:pb-0">
                          <button
                            type="button"
                            onClick={() => toggleMilestone(phase.id, m.id)}
                            className="w-full text-left flex items-start gap-3 group"
                          >
                            {m.completed ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 group-hover:text-blue-600 mt-0.5 shrink-0" />
                            )}
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-sm font-medium ${
                                    m.completed ? 'line-through text-slate-400' : 'text-slate-900'
                                  }`}
                                >
                                  {m.title}
                                </span>
                                <span className="text-xs text-slate-400 capitalize">
                                  · {m.category}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {m.description}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {/* Alternative Pathways */}
          {profile.alternativePaths.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Adjacent & Alternative Career Pathways
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.alternativePaths.map((alt) => (
                  <div
                    key={alt.title}
                    className="p-4 rounded-lg border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-slate-900">{alt.title}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{alt.overlapReason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTargetCareerInput(alt.title)}
                      className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      Explore <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Skill-Gap Matrix & Daily Learning Plan */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredSkills.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No skills match this filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredSkills.map((skill) => {
                const challenge = challengesBySkill[skill.id];
                const evaluation = evalBySkill[skill.id];
                const isOpen = activeChallengeSkillId === skill.id;
                const isGen = challengeLoadingId === skill.id;
                const isEval = evalLoadingId === skill.id;

                return (
                  <div key={skill.id} className="p-5 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900">{skill.name}</h3>
                          <span className="text-xs text-slate-500">
                            · {skill.priority === 'core' ? 'Core Requirement' : 'Supporting Skill'}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              skill.mastered ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            · {skill.mastered ? 'Mastered' : 'Gap to Close'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{skill.whyNeeded}</p>
                        <p className="text-xs text-slate-800">
                          <strong>Daily 30-min task:</strong> {skill.dailyMicroTask}
                        </p>
                        <p className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                          {skill.resourceTitle} — {skill.resourcePlatform}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
                        <button
                          type="button"
                          disabled={isGen}
                          onClick={async () => {
                            if (isOpen && challenge) {
                              setActiveChallengeSkillId(null);
                              return;
                            }
                            setActiveChallengeSkillId(skill.id);
                            if (challenge) return;
                            setError(null);
                            setChallengeLoadingId(skill.id);
                            try {
                              const next = await generateSkillChallengeApi({
                                skillName: skill.name,
                                stage: profile.stage,
                                targetCareer: profile.targetCareer,
                              });
                              setChallengesBySkill((prev) => ({ ...prev, [skill.id]: next }));
                            } catch (err) {
                              setError(
                                err instanceof Error ? err.message : 'Could not load practice challenge.'
                              );
                            } finally {
                              setChallengeLoadingId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          {isGen ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Loading Task...
                            </>
                          ) : (
                            <>
                              <Code2 className="w-3.5 h-3.5" />
                              {isOpen && challenge ? 'Hide Practice Check' : 'Practice Check'}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleSkillMastery(skill.id)}
                          className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                            skill.mastered
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {skill.mastered ? 'Marked Mastered' : 'Mark as Mastered'}
                        </button>
                      </div>
                    </div>

                    {isOpen && challenge && (
                      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-slate-900">
                            Practical Assignment · {challenge.title}
                          </p>
                          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {challenge.prompt}
                          </p>
                          <p className="text-[11px] text-slate-500">Hint: {challenge.hint}</p>
                        </div>

                        <textarea
                          rows={3}
                          value={answersBySkill[skill.id] ?? ''}
                          onChange={(e) =>
                            setAnswersBySkill((prev) => ({ ...prev, [skill.id]: e.target.value }))
                          }
                          placeholder="Write your code snippet, query, or reasoning here..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
                        />

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isEval || !(answersBySkill[skill.id] ?? '').trim()}
                            onClick={async () => {
                              setError(null);
                              setEvalLoadingId(skill.id);
                              try {
                                const res = await evaluateSkillChallengeApi({
                                  skillName: skill.name,
                                  stage: profile.stage,
                                  challengePrompt: challenge.prompt,
                                  studentAnswer: answersBySkill[skill.id] ?? '',
                                });
                                setEvalBySkill((prev) => ({ ...prev, [skill.id]: res }));
                                if (res.passed && !skill.mastered) {
                                  toggleSkillMastery(skill.id);
                                }
                              } catch (err) {
                                setError(
                                  err instanceof Error ? err.message : 'Unable to evaluate answer.'
                                );
                              } finally {
                                setEvalLoadingId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors"
                          >
                            {isEval ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Checking Solution...
                              </>
                            ) : (
                              'Submit & Check'
                            )}
                          </button>
                        </div>

                        {evaluation && (
                          <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
                            <p
                              className={`font-semibold ${
                                evaluation.passed ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {evaluation.passed
                                ? 'Passed — Skill marked as Mastered'
                                : 'Almost there — Review feedback and refine'}
                            </p>
                            <p className="text-slate-700 leading-relaxed">{evaluation.feedback}</p>
                            <pre className="p-3 rounded-lg bg-white border border-slate-200 text-[11px] font-mono text-slate-800 overflow-x-auto whitespace-pre-wrap">
                              {evaluation.modelSolution}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
