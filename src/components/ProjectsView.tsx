import { useState } from 'react';
import { CheckSquare, Square, Loader2, Plus, Copy, Check, GitBranch } from 'lucide-react';
import { ProjectBlueprint, StudentProfile } from '../types/career';
import { generateProjectsApi } from '../lib/api';

interface ProjectsViewProps {
  profile: StudentProfile;
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
}

export function ProjectsView({ profile, onUpdateProfile }: ProjectsViewProps) {
  const [theme, setTheme] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function handleGenerateProjects(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await generateProjectsApi({
        targetCareer: profile.targetCareer,
        stage: profile.stage,
        currentSkills: profile.currentSkills,
        interestTheme: theme || profile.interests.join(', '),
      });
      onUpdateProfile((prev) => ({
        ...prev,
        projects: [
          ...res.projects.map((p) => ({
            ...p,
            id: `${p.id}-${Date.now()}`,
            status: 'planned' as const,
            completedSteps: [],
          })),
          ...prev.projects,
        ],
      }));
      setTheme('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate project ideas.');
    } finally {
      setLoading(false);
    }
  }

  function toggleStep(projectId: string, stepIdx: number) {
    onUpdateProfile((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const current = p.completedSteps ?? [];
        const next = current.includes(stepIdx)
          ? current.filter((i) => i !== stepIdx)
          : [...current, stepIdx];
        const status: ProjectBlueprint['status'] =
          next.length === 0
            ? 'planned'
            : next.length >= p.buildSteps.length
              ? 'shipped'
              : 'in_progress';
        return { ...p, completedSteps: next, status };
      }),
    }));
  }

  function updateRepoUrl(projectId: string, repoUrl: string) {
    onUpdateProfile((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, repoUrl } : p)),
    }));
  }

  function copyReadme(project: ProjectBlueprint) {
    const md = `# ${project.title}\n\n## Problem\n${project.problemStatement}\n\n## Tech Stack\n${project.techStack.map((t) => `- ${t}`).join('\n')}\n\n## Architecture & Roadmap\n${project.buildSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n## Open Source & Contributions\n${project.openSourceHook}\n`;
    navigator.clipboard.writeText(md);
    setCopiedId(project.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const shippedCount = profile.projects.filter((p) => p.status === 'shipped').length;

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 04 · Build & Showcase Portfolio
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Turn Learning into Proof of Work
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Real projects tailored to <strong className="font-medium text-slate-800">{profile.targetCareer}</strong> and your current skills—complete with step-by-step build milestones, open-source hooks, and GitHub README starters.
            </p>
          </div>
          <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Active Blueprints</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-slate-900">
                {profile.projects.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Shipped</p>
              <p className="text-xl font-semibold font-mono tabular-nums text-emerald-700">
                {shippedCount}
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleGenerateProjects}
          className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100"
        >
          <input
            type="text"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="Optional theme: e.g., Student productivity, Local commerce, Healthcare, Climate..."
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Ideas...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Generate AI Project Blueprints
              </>
            )}
          </button>
        </form>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
      </section>

      {profile.projects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900">No project blueprints yet</p>
          <p className="text-xs text-slate-500">
            Use the generator above to create practical portfolio projects for your stage.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {profile.projects.map((project) => {
            const doneCount = project.completedSteps?.length ?? 0;
            const statusLabel =
              project.status === 'shipped'
                ? 'Shipped'
                : project.status === 'in_progress'
                  ? 'In Progress'
                  : 'Planned';
            const statusColor =
              project.status === 'shipped'
                ? 'text-emerald-700'
                : project.status === 'in_progress'
                  ? 'text-blue-700'
                  : 'text-slate-500';

            return (
              <article
                key={project.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-medium text-slate-500">{project.level}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className={`font-medium ${statusColor}`}>{statusLabel}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {doneCount}/{project.buildSteps.length} steps
                        </span>
                      </div>
                      <h2 className="text-lg font-semibold text-slate-900">{project.title}</h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyReadme(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedId === project.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Copied README
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy README
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {project.problemStatement}
                  </p>

                  <p className="text-xs text-slate-700">
                    <strong className="text-slate-900">Stack:</strong>{' '}
                    {project.techStack.join(' · ')}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-800">Build Checklist</p>
                    <ul className="space-y-2">
                      {project.buildSteps.map((step, idx) => {
                        const checked = project.completedSteps?.includes(idx) ?? false;
                        return (
                          <li key={idx}>
                            <button
                              type="button"
                              onClick={() => toggleStep(project.id, idx)}
                              className="w-full text-left flex items-start gap-2.5 group"
                            >
                              {checked ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400 group-hover:text-blue-600 mt-0.5 shrink-0" />
                              )}
                              <span
                                className={`text-xs leading-relaxed ${
                                  checked ? 'line-through text-slate-400' : 'text-slate-700'
                                }`}
                              >
                                {step}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                    <p className="text-xs font-medium text-slate-800 inline-flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5 text-slate-500" />
                      Open-Source & Showcase Angle
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {project.openSourceHook}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    value={project.repoUrl ?? ''}
                    onChange={(e) => updateRepoUrl(project.id, e.target.value)}
                    placeholder={`https://github.com/${profile.githubHandle || 'username'}/${project.title
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .slice(0, 28)}`}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-mono text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
