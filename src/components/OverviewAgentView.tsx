import { useState } from 'react';
import {
  ArrowRight,
  CheckSquare,
  Square,
  Loader2,
  RefreshCw,
  Send,
  Clock,
  Check,
} from 'lucide-react';
import {
  ChatMessage,
  ProposedAgentAction,
  StudentProfile,
  WorkspaceTab,
} from '../types/career';
import { generateWeeklyPlanApi, sendAgentMessageApi } from '../lib/api';
import { Avatar } from './Avatar';

interface OverviewAgentViewProps {
  profile: StudentProfile;
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

const QUICK_PROMPTS = [
  'What is the single most important thing I should focus on this week?',
  'Which upcoming opportunity matches my current skills best?',
  'How do I balance academics with building real projects?',
];

export function OverviewAgentView({
  profile,
  onUpdateProfile,
  onNavigate,
}: OverviewAgentViewProps) {
  const [planLoading, setPlanLoading] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allMilestones = profile.phases.flatMap((p) => p.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const masteredSkills = profile.skills.filter((s) => s.mastered).length;
  const shippedProjects = profile.projects.filter((p) => p.status === 'shipped').length;
  const trackedApps = Object.values(profile.applicationStatuses).filter(
    (s) => s !== 'none'
  ).length;

  async function handleRefreshPlan() {
    setError(null);
    setPlanLoading(true);
    try {
      const nextPlan = await generateWeeklyPlanApi(profile);
      onUpdateProfile((prev) => ({
        ...prev,
        weeklyPlan: nextPlan,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh weekly action plan.');
    } finally {
      setPlanLoading(false);
    }
  }

  function toggleWeeklyTask(index: number) {
    onUpdateProfile((prev) => {
      if (!prev.weeklyPlan) return prev;
      return {
        ...prev,
        weeklyPlan: {
          ...prev.weeklyPlan,
          weeklyTasks: prev.weeklyPlan.weeklyTasks.map((t, i) =>
            i === index ? { ...t, done: !t.done } : t
          ),
        },
      };
    });
  }

  async function handleSendChat(textToSend?: string) {
    const content = (textToSend ?? chatInput).trim();
    if (!content || chatLoading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: 'Now',
    };

    const updatedHistory = [...profile.agentMessages, userMsg];
    onUpdateProfile((prev) => ({
      ...prev,
      agentMessages: updatedHistory,
    }));
    if (!textToSend) setChatInput('');

    setChatLoading(true);
    try {
      const res = await sendAgentMessageApi(profile, content, updatedHistory);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: 'Now',
        proposedActions: res.proposedActions,
      };
      onUpdateProfile((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, assistantMsg],
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach AI career agent.');
    } finally {
      setChatLoading(false);
    }
  }

  function handleApproveAction(messageId: string, action: ProposedAgentAction) {
    if (action.type === 'navigate' && action.targetTab) {
      onNavigate(validTab(action.targetTab));
      return;
    }

    onUpdateProfile((prev) => {
      let nextPhases = prev.phases;
      let nextSkills = prev.skills;

      if (action.type === 'add_milestone' && action.title) {
        const newMilestone = {
          id: `m-agent-${Date.now()}`,
          title: action.title,
          description: action.description || 'Added by Compass Career Agent upon your approval.',
          category: 'skill',
          completed: false,
        };
        if (nextPhases.length > 0) {
          nextPhases = nextPhases.map((p, idx) =>
            idx === 0 ? { ...p, milestones: [...p.milestones, newMilestone] } : p
          );
        } else {
          nextPhases = [
            {
              id: 'phase-agent-1',
              phaseTitle: 'Phase 1: Immediate Next Steps',
              timeframe: 'Weeks 1–2',
              focus: 'Action items approved with your Career Companion',
              milestones: [newMilestone],
            },
          ];
        }
      }

      if (action.type === 'add_skill' && action.title) {
        const exists = nextSkills.some(
          (s) => s.name.toLowerCase() === action.title!.toLowerCase()
        );
        if (!exists) {
          nextSkills = [
            ...nextSkills,
            {
              id: `sk-agent-${Date.now()}`,
              name: action.title,
              priority: 'core',
              whyNeeded: 'Recommended by your personal AI career companion.',
              dailyMicroTask: action.description || 'Practice 25 minutes daily.',
              resourceTitle: `${action.title} Fundamentals`,
              resourcePlatform: 'Curated Path',
              mastered: false,
            },
          ];
        }
      }

      return {
        ...prev,
        phases: nextPhases,
        skills: nextSkills,
        agentMessages: prev.agentMessages.map((m) =>
          m.id === messageId
            ? {
                ...m,
                proposedActions: m.proposedActions?.map((a) =>
                  a.id === action.id ? { ...a, applied: true } : a
                ),
              }
            : m
        ),
      };
    });
  }

  const plan = profile.weeklyPlan;
  const validTab = (tab: string): WorkspaceTab => {
    const allowed: WorkspaceTab[] = [
      'overview',
      'discovery',
      'roadmap',
      'projects',
      'opportunities',
      'identity',
    ];
    return allowed.includes(tab as WorkspaceTab) ? (tab as WorkspaceTab) : 'roadmap';
  };

  return (
    <div className="space-y-6">
      {/* Student Journey Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <Avatar name={profile.name} src={profile.avatarUrl} size="lg" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{profile.stage}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.location}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{profile.weeklyHours} hrs/week</span>
              </div>
              <h1 className="text-xl lg:text-2xl font-bold text-slate-900">
                {profile.name} — {profile.targetCareer}
              </h1>
              <p className="text-xs text-slate-600">{profile.streamOrMajor}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('discovery')}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Revisit Career Discovery
            </button>
            <button
              type="button"
              disabled={planLoading}
              onClick={handleRefreshPlan}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {planLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Syncing Weekly Plan...
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  Update Weekly Action Plan
                </>
              )}
            </button>
          </div>
        </div>

        {/* 6-Stage End-to-End Career Journey Strip */}
        <div className="pt-4 border-t border-slate-100">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Guided Career Journey
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              {
                step: '01. Discover',
                tab: 'discovery' as WorkspaceTab,
                status: profile.discovery ? 'Path chosen' : 'Needs quiz',
                done: Boolean(profile.discovery),
              },
              {
                step: '02. Roadmap',
                tab: 'roadmap' as WorkspaceTab,
                status: `${completedMilestones}/${allMilestones.length} done`,
                done: completedMilestones > 0,
              },
              {
                step: '03. Upskill',
                tab: 'roadmap' as WorkspaceTab,
                status: `${masteredSkills}/${profile.skills.length} skills`,
                done: masteredSkills > 0,
              },
              {
                step: '04. Projects',
                tab: 'projects' as WorkspaceTab,
                status: `${profile.projects.length} builds`,
                done: profile.projects.length > 0,
              },
              {
                step: '05. Opportunities',
                tab: 'opportunities' as WorkspaceTab,
                status: `${trackedApps} tracked`,
                done: trackedApps > 0,
              },
              {
                step: '06. Identity',
                tab: 'identity' as WorkspaceTab,
                status: profile.bioDraft ? 'Ready to pitch' : 'Draft bio',
                done: Boolean(profile.bioDraft),
              },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className="text-left px-3 py-2.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {item.step}
                  </span>
                  {item.done && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                </div>
                <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5 truncate">
                  {item.status}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* 4-column real computed metrics strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="text-left p-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <p className="text-xs text-slate-500">Roadmap Milestones</p>
            <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {completedMilestones} / {allMilestones.length}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="text-left p-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <p className="text-xs text-slate-500">Skills Mastered</p>
            <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {masteredSkills} / {profile.skills.length}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-left p-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <p className="text-xs text-slate-500">Portfolio Builds</p>
            <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {profile.projects.length} active · {shippedProjects} shipped
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="text-left p-3.5 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <p className="text-xs text-slate-500">Tracked Opportunities</p>
            <p className="text-lg font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {trackedApps} in pipeline
            </p>
          </button>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
      </section>

      {/* Main Ecosystem Split: Weekly Action Plan (7 cols) + AI Companion (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Focal Anchor: Next Best Action */}
          {plan ? (
            <>
              <section className="bg-slate-900 text-white rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                  <span className="font-medium text-blue-300">Next Best Action Today</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {plan.nextBestAction.estimatedMinutes} min
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-white text-balance">
                  {plan.nextBestAction.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {plan.nextBestAction.reason}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate(validTab(plan.nextBestAction.targetTab))}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Open Workspace Step
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </section>

              {/* Weekly Action Checklist */}
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <p className="text-xs font-medium text-slate-500">Personalized Weekly Plan</p>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                    {plan.headline}
                  </h3>
                </div>

                <ul className="divide-y divide-slate-100">
                  {plan.weeklyTasks.map((item, idx) => (
                    <li key={idx} className="py-3 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => toggleWeeklyTask(idx)}
                        className="w-full text-left flex items-start gap-3 group"
                      >
                        {item.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 group-hover:text-blue-600 mt-0.5 shrink-0" />
                        )}
                        <div className="flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono tabular-nums font-medium text-slate-700">
                              {item.dayLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{item.duration}</span>
                          </div>
                          <p
                            className={`text-sm ${
                              item.done ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {item.task}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <p className="text-xs font-semibold text-slate-800">
                    Proactive Opportunity Advisory
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {plan.opportunityAdvice}
                  </p>
                </div>
              </section>
            </>
          ) : (
            <section className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
              <p className="text-base font-semibold text-slate-900">
                Generate Your First Weekly Career Plan
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Let your personal AI career agent synthesize your stage, roadmap, projects, and deadlines into a focused weekly schedule.
              </p>
              <button
                type="button"
                disabled={planLoading}
                onClick={handleRefreshPlan}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                {planLoading ? 'Generating...' : 'Create Weekly Action Plan'}
              </button>
            </section>
          )}
        </div>

        {/* Personal AI Career Companion Chat */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl flex flex-col h-[620px]">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Personal AI Career Companion
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Context-aware guidance synced with {profile.name}’s roadmap, skills & deadlines
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {profile.agentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-800 border border-slate-200/70'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && msg.proposedActions && msg.proposedActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                    {msg.proposedActions.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        disabled={act.applied}
                        onClick={() => handleApproveAction(msg.id, act)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          act.applied
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'
                        }`}
                      >
                        {act.applied ? (
                          <>
                            <Check className="w-3 h-3" /> Added to Workspace
                          </>
                        ) : (
                          <>
                            {act.label}
                            <ArrowRight className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                <span className="text-[11px] text-slate-400 mt-1 px-1">
                  {msg.role === 'user' ? profile.name : 'Compass Agent'} · {msg.timestamp}
                </span>
              </div>
            ))}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Reviewing your roadmap and goals...
              </div>
            )}
          </div>

          <div className="p-4 border-t border-slate-200 space-y-2.5 bg-slate-50/70 rounded-b-xl">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={chatLoading}
                  onClick={() => handleSendChat(qp)}
                  className="text-left px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-md transition-colors"
                >
                  {qp}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask anything about streams, skills, projects, or jobs..."
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                aria-label="Send message to career companion"
                className="p-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
