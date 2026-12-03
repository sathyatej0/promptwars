import { useState } from 'react';
import { Loader2, Download, Check, MessageSquare, FileText, Globe } from 'lucide-react';
import {
  InterviewEvaluation,
  ResumeOptimization,
  StudentProfile,
} from '../types/career';
import { evaluateInterviewApi, optimizeIdentityApi } from '../lib/api';

interface IdentityViewProps {
  profile: StudentProfile;
  onUpdateProfile: (updater: (prev: StudentProfile) => StudentProfile) => void;
}

const STARTER_QUESTIONS = [
  'Tell me about a project or technical challenge you built from scratch and what you learned.',
  'Walk me through a time you had to debug a tricky problem or learn a completely new concept quickly.',
  'Why are you interested in this field, and how do your current skills prepare you for it?',
  'Explain one technical or design tradeoff you made in your favorite project.',
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function IdentityView({ profile, onUpdateProfile }: IdentityViewProps) {
  const [subTab, setSubTab] = useState<'resume' | 'portfolio' | 'interview'>('resume');

  // Resume & LinkedIn state
  const [headline, setHeadline] = useState(profile.linkedinHeadline);
  const [bioDraft, setBioDraft] = useState(profile.bioDraft);
  const [bulletsDraft, setBulletsDraft] = useState(profile.experienceBulletsDraft);
  const [resumeOpt, setResumeOpt] = useState<ResumeOptimization | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const [appliedMsg, setAppliedMsg] = useState(false);

  // Mock Interview state
  const [question, setQuestion] = useState(STARTER_QUESTIONS[0]);
  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleOptimizeIdentity(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOptimizing(true);
    try {
      const res = await optimizeIdentityApi({
        targetRole: profile.targetCareer,
        stage: profile.stage,
        skills: profile.currentSkills,
        projects: profile.projects.map((p) => `${p.title}: ${p.problemStatement}`),
        draftBio: bioDraft,
        draftBullets: bulletsDraft,
      });
      setResumeOpt(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to optimize profile.');
    } finally {
      setOptimizing(false);
    }
  }

  function applyOptimizationToProfile() {
    if (!resumeOpt) return;
    setHeadline(resumeOpt.improvedHeadline);
    setBioDraft(resumeOpt.improvedSummary);
    setBulletsDraft(resumeOpt.upgradedBullets.join('\n'));
    onUpdateProfile((prev) => ({
      ...prev,
      linkedinHeadline: resumeOpt.improvedHeadline,
      bioDraft: resumeOpt.improvedSummary,
      experienceBulletsDraft: resumeOpt.upgradedBullets.join('\n'),
    }));
    setAppliedMsg(true);
    setTimeout(() => setAppliedMsg(false), 2500);
  }

  function downloadResumeMarkdown() {
    const content = `# ${profile.name}
${headline}
Location: ${profile.location} · GitHub: github.com/${profile.githubHandle || 'student'}

## Summary
${bioDraft}

## Target Role
${profile.targetCareer} (${profile.stage})

## Skills
${profile.currentSkills.join(', ')}

## Projects & Experience
${bulletsDraft
  .split('\n')
  .filter(Boolean)
  .map((b) => `- ${b}`)
  .join('\n')}
`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name.toLowerCase().replace(/\s+/g, '-')}-resume.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleEvaluateAnswer(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim()) return;
    setError(null);
    setEvaluating(true);
    try {
      const res = await evaluateInterviewApi({
        targetRole: profile.targetCareer,
        stage: profile.stage,
        question,
        answer,
      });
      setEvaluation(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate interview response.');
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Block 06 · Professional Identity & Interview Preparation
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Present Your Work with Clarity & Confidence
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Tailor your resume summary, LinkedIn headline, and project bullets for <strong className="font-medium text-slate-800">{profile.targetCareer}</strong>, or practice realistic mock interviews.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 self-start">
            <button
              type="button"
              onClick={() => setSubTab('resume')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'resume'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Resume & LinkedIn
            </button>
            <button
              type="button"
              onClick={() => setSubTab('portfolio')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'portfolio'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Portfolio Site
            </button>
            <button
              type="button"
              onClick={() => setSubTab('interview')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'interview'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Mock Interview
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
      </section>

      {subTab === 'resume' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Draft Editor */}
          <form
            onSubmit={handleOptimizeIdentity}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">Your Draft Profile</h2>
              <button
                type="button"
                onClick={downloadResumeMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Export Markdown CV
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="linkedin-headline" className="block text-xs font-medium text-slate-700">
                LinkedIn / Portfolio Headline
              </label>
              <input
                id="linkedin-headline"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bio-draft" className="block text-xs font-medium text-slate-700">
                Resume Summary / About Bio
              </label>
              <textarea
                id="bio-draft"
                rows={3}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bullets-draft" className="block text-xs font-medium text-slate-700">
                Project & Experience Bullet Points (one per line)
              </label>
              <textarea
                id="bullets-draft"
                rows={5}
                value={bulletsDraft}
                onChange={(e) => setBulletsDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={optimizing}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {optimizing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Optimizing for {profile.targetCareer}...
                </>
              ) : (
                `Optimize Identity for ${profile.targetCareer}`
              )}
            </button>
          </form>

          {/* AI Optimization Output */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">AI-Enhanced Suggestions</h2>
              {resumeOpt && (
                <button
                  type="button"
                  onClick={applyOptimizationToProfile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {appliedMsg ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Applied
                    </>
                  ) : (
                    'Apply to Draft'
                  )}
                </button>
              )}
            </div>

            {!resumeOpt ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm font-medium text-slate-800">Ready to review your profile</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Click Optimize Identity to rewrite generic lines into clear, role-aligned bullets and surface missing ATS keywords.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Recommended Headline
                  </p>
                  <p className="font-medium text-slate-900">{resumeOpt.improvedHeadline}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Upgraded Summary
                  </p>
                  <p className="text-slate-700 leading-relaxed">{resumeOpt.improvedSummary}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    Outcome-Oriented Bullets
                  </p>
                  <ul className="space-y-1.5 list-disc list-inside text-slate-700 text-xs leading-relaxed">
                    {resumeOpt.upgradedBullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    LinkedIn & GitHub Tips
                  </p>
                  <ul className="space-y-1 list-disc list-inside text-slate-600 text-xs leading-relaxed">
                    {resumeOpt.linkedinTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-600">
                    <strong className="text-slate-800">Role Keywords:</strong>{' '}
                    {resumeOpt.atsKeywords.join(' · ')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : subTab === 'portfolio' ? (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Personal Website Preview
              </h2>
              <p className="text-xs text-slate-500">
                Auto-composed from your Career OS profile, skills, and project builds.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const projectsHtml = profile.projects
                  .map(
                    (p) =>
                      `<article style="border:1px solid #e2e8f0;border-radius:10px;padding:18px;background:#fff;"><div style="font-size:12px;color:#64748b;">${escapeHtml(p.level)} · ${escapeHtml(p.techStack.join(' · '))}</div><h3 style="margin:6px 0;font-size:16px;color:#0f172a;">${escapeHtml(p.title)}</h3><p style="margin:0;font-size:14px;color:#475569;line-height:1.6;">${escapeHtml(p.problemStatement)}</p></article>`
                  )
                  .join('\n');

                const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(profile.name)} — Portfolio</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:48px auto;padding:0 20px;color:#0f172a;background:#f8fafc;line-height:1.6}h1{font-size:32px;margin:0 0 6px}h2{font-size:18px;margin:32px 0 12px}.grid{display:grid;gap:16px}</style>
</head>
<body>
<header>
  <p style="font-size:13px;color:#2563eb;margin:0 0 8px;">${escapeHtml(profile.targetCareer)} · ${escapeHtml(profile.location)}</p>
  <h1>${escapeHtml(profile.name)}</h1>
  <p style="font-size:16px;color:#334155;margin:0 0 12px;">${escapeHtml(headline)}</p>
  <p style="font-size:14px;color:#475569;">${escapeHtml(bioDraft)}</p>
  <p style="font-size:13px;color:#64748b;">GitHub: github.com/${escapeHtml(profile.githubHandle || 'student')}</p>
</header>
<section>
  <h2>Core Skills</h2>
  <p style="font-size:14px;color:#334155;">${escapeHtml(profile.currentSkills.join(' · ') || 'Exploring core fundamentals')}</p>
</section>
<section>
  <h2>Selected Projects</h2>
  <div class="grid">${projectsHtml}</div>
</section>
</body>
</html>`;
                const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${profile.name.toLowerCase().replace(/\s+/g, '-')}-portfolio.html`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
            >
              <Download className="w-3.5 h-3.5" />
              Download index.html Portfolio
            </button>
          </div>

          {/* Live Portfolio Site Canvas */}
          <div className="p-6 lg:p-10 bg-slate-50">
            <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-6">
              <div className="space-y-2 pb-5 border-b border-slate-100">
                <p className="text-xs font-medium text-blue-700">
                  {profile.targetCareer} · {profile.location}
                </p>
                <h3 className="text-2xl font-bold text-slate-900">{profile.name}</h3>
                <p className="text-sm font-medium text-slate-700">{headline}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{bioDraft}</p>
                <p className="text-xs font-mono text-slate-500 pt-1">
                  github.com/{profile.githubHandle || 'student'}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Skills & Tools
                </h4>
                <p className="text-sm text-slate-800">
                  {profile.currentSkills.length > 0
                    ? profile.currentSkills.join(' · ')
                    : 'Add mastered skills in Roadmap & Skills to populate your portfolio.'}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Featured Builds ({profile.projects.length})
                </h4>
                {profile.projects.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No projects yet. Generate blueprints in Projects & GitHub.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {profile.projects.map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1.5"
                      >
                        <p className="text-[11px] text-slate-500">
                          {p.level} · {p.techStack.join(' · ')}
                        </p>
                        <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {p.problemStatement}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Mock Interview Coach */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleEvaluateAnswer}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Practice Question & Response
            </h2>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-700">
                Choose a prompt or type your own
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQuestion(q)}
                    className={`px-2.5 py-1 text-xs rounded-md border transition-colors ${
                      question === q
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Prompt {idx + 1}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="interview-answer" className="block text-xs font-medium text-slate-700">
                Your Answer (use concrete examples, actions, and results)
              </label>
              <textarea
                id="interview-answer"
                rows={6}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Write how you would answer this in an internship or scholarship interview..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={evaluating || !answer.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {evaluating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Evaluating Response...
                </>
              ) : (
                'Get Interviewer Feedback'
              )}
            </button>
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Constructive Interview Coaching
            </h2>

            {!evaluation ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm font-medium text-slate-800">Practice out loud or in writing</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Submit an answer on the left to get structured feedback, a stronger sample phrasing, and a follow-up interviewer question.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-700">
                    Assessment · {evaluation.readinessLevel}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {evaluation.feedbackSummary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-emerald-800 mb-1">What Worked</p>
                    <ul className="list-disc list-inside space-y-1 text-slate-600">
                      {evaluation.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-amber-800 mb-1">What to Sharpen</p>
                    <ul className="list-disc list-inside space-y-1 text-slate-600">
                      {evaluation.improvements.map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <p className="text-xs font-semibold text-slate-800">Stronger Sample Phrasing</p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {evaluation.sampleBetterAnswer}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-600">
                    <strong className="text-slate-900">Next Follow-Up:</strong>{' '}
                    {evaluation.followUpQuestion}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuestion(evaluation.followUpQuestion);
                      setAnswer('');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Practice Follow-Up
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
