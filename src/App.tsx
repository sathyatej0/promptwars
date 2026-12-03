import { useEffect, useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  Map,
  FolderGit2,
  Briefcase,
  UserCheck,
  Menu,
  X,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { CareerOption, StudentProfile, StudentStage, WorkspaceTab } from './types/career';
import { STUDENT_PRESETS } from './data/presets';
import { generateRoadmapApi } from './lib/api';
import { Avatar } from './components/Avatar';
import { OverviewAgentView } from './components/OverviewAgentView';
import { DiscoveryView } from './components/DiscoveryView';
import { RoadmapView } from './components/RoadmapView';
import { ProjectsView } from './components/ProjectsView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { IdentityView } from './components/IdentityView';

const STORAGE_KEY = 'compass_career_os_profiles_v1';
const ACTIVE_ID_KEY = 'compass_career_os_active_id_v1';

const NAV_ITEMS: { id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview & Agent', icon: LayoutDashboard },
  { id: 'discovery', label: 'Career Discovery', icon: Compass },
  { id: 'roadmap', label: 'Roadmap & Skills', icon: Map },
  { id: 'projects', label: 'Projects & GitHub', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities & Jobs', icon: Briefcase },
  { id: 'identity', label: 'Identity & Interview', icon: UserCheck },
];

export default function App() {
  const [profiles, setProfiles] = useState<StudentProfile[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return STUDENT_PRESETS;
  });

  const [activeId, setActiveId] = useState<string>(() => {
    try {
      return localStorage.getItem(ACTIVE_ID_KEY) || STUDENT_PRESETS[0].id;
    } catch {
      return STUDENT_PRESETS[0].id;
    }
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newStudentOpen, setNewStudentOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newStage, setNewStage] = useState<StudentStage>('Class 10 (Completed)');
  const [newConfusion, setNewConfusion] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
      localStorage.setItem(ACTIVE_ID_KEY, activeId);
    } catch {
      // ignore storage errors
    }
  }, [profiles, activeId]);

  const activeProfile =
    profiles.find((p) => p.id === activeId) ?? profiles[0] ?? STUDENT_PRESETS[0];

  function updateActiveProfile(updater: (prev: StudentProfile) => StudentProfile) {
    setProfiles((prevList) =>
      prevList.map((p) => (p.id === activeProfile.id ? updater(p) : p))
    );
  }

  async function handleAdoptCareer(career: CareerOption) {
    const roadmap = await generateRoadmapApi({
      targetCareer: career.title,
      stage: activeProfile.stage,
      currentSkills: activeProfile.currentSkills,
      weeklyHours: activeProfile.weeklyHours,
    });

    updateActiveProfile((prev) => ({
      ...prev,
      targetCareer: career.title,
      streamOrMajor: career.streamOrDegreePath,
      roadmapSummary: roadmap.roadmapSummary,
      phases: roadmap.phases.map((p) => ({
        ...p,
        milestones: p.milestones.map((m) => ({ ...m, completed: false })),
      })),
      skills: roadmap.skills.map((s) => ({
        ...s,
        mastered: prev.currentSkills.some(
          (cs) => cs.toLowerCase() === s.name.toLowerCase()
        ),
      })),
      alternativePaths: roadmap.alternativePaths,
    }));
    setActiveTab('roadmap');
  }

  function handleCreateCustomStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    const id = `custom-${Date.now()}`;
    const custom: StudentProfile = {
      id,
      name: newName.trim(),
      stage: newStage,
      location: 'India',
      weeklyHours: 8,
      targetCareer: 'Exploring Options',
      streamOrMajor: newStage,
      interests: ['Logic Puzzles', 'Building Apps & Websites'],
      subjects: ['Mathematics', 'Computer Science / IT'],
      workStyle: 'Hands-on exploration',
      confusionStatement:
        newConfusion.trim() ||
        "I don't know what career to choose, what to study, which skills to learn, or which projects and opportunities fit me.",
      currentSkills: [],
      githubHandle: newName.trim().toLowerCase().replace(/\s+/g, '-'),
      linkedinHeadline: `${newName.trim()} · ${newStage}`,
      bioDraft: '',
      experienceBulletsDraft: '',
      discovery: null,
      roadmapSummary: 'Run Career Discovery first to unlock a personalized step-by-step roadmap.',
      phases: [],
      skills: [],
      alternativePaths: [],
      projects: [],
      applicationStatuses: {},
      weeklyPlan: null,
      agentMessages: [
        {
          id: `welcome-${Date.now()}`,
          role: 'assistant',
          content: `Hi ${newName.trim()}. Let's turn uncertainty into a clear plan. Start by running Career Discovery so we can identify your best-fit stream, career options, and first 3 steps.`,
          timestamp: 'Now',
        },
      ],
    };

    setProfiles((prev) => [...prev, custom]);
    setActiveId(id);
    setNewStudentOpen(false);
    setNewName('');
    setNewConfusion('');
    setActiveTab('discovery');
  }

  function handleResetDemo() {
    setProfiles(STUDENT_PRESETS);
    setActiveId(STUDENT_PRESETS[0].id);
    setActiveTab('overview');
  }

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview & Agent';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (260px desktop, drawer mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Compass Career OS
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Student Journey Demo Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Student Journeys
              </span>
              <button
                type="button"
                onClick={() => setNewStudentOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline"
              >
                <Plus className="w-3 h-3" /> New
              </button>
            </div>
            <div className="space-y-1">
              {profiles.map((p) => {
                const selected = p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActiveId(p.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left transition-colors ${
                      selected
                        ? 'bg-slate-900 text-white'
                        : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <Avatar name={p.name} src={p.avatarUrl} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium truncate">{p.name}</p>
                      <p
                        className={`text-[11px] truncate ${
                          selected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {p.stage}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Career OS modules" className="space-y-1">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Workspace
            </span>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={handleResetDemo}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Student Presets
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Contextual Top Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                {activeProfile.name}
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">{activeNavLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setActiveTab(activeTab === 'discovery' ? 'overview' : 'discovery')
            }
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {activeTab === 'discovery' ? 'Back to Career Agent' : 'Run Career Discovery'}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewAgentView
              profile={activeProfile}
              onUpdateProfile={updateActiveProfile}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'discovery' && (
            <DiscoveryView
              profile={activeProfile}
              onUpdateProfile={updateActiveProfile}
              onAdoptCareer={handleAdoptCareer}
            />
          )}
          {activeTab === 'roadmap' && (
            <RoadmapView
              profile={activeProfile}
              onUpdateProfile={updateActiveProfile}
            />
          )}
          {activeTab === 'projects' && (
            <ProjectsView
              profile={activeProfile}
              onUpdateProfile={updateActiveProfile}
            />
          )}
          {activeTab === 'opportunities' && (
            <OpportunitiesView
              profile={activeProfile}
              onUpdateProfile={updateActiveProfile}
            />
          )}
          {activeTab === 'identity' && (
            <IdentityView
              profile={activeProfile}
              onUpdateProfile={updateActiveProfile}
            />
          )}
        </main>
      </div>

      {/* Create New Student Journey Modal */}
      {newStudentOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-student-title"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="new-student-title" className="text-lg font-semibold text-slate-900">
                Start a New Student Journey
              </h2>
              <button
                type="button"
                onClick={() => setNewStudentOpen(false)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomStudent} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="new-student-name" className="block text-xs font-medium text-slate-700">
                  Student Name
                </label>
                <input
                  id="new-student-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Meera Patel"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-student-stage" className="block text-xs font-medium text-slate-700">
                  Current Education Stage
                </label>
                <select
                  id="new-student-stage"
                  value={newStage}
                  onChange={(e) => setNewStage(e.target.value as StudentStage)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option value="Class 10 (Completed)">Class 10 (Completed)</option>
                  <option value="Class 12 / Intermediate">Class 12 / Intermediate</option>
                  <option value="Undergraduate (Year 1–2)">Undergraduate (Year 1–2)</option>
                  <option value="Undergraduate (Year 3–4)">Undergraduate (Year 3–4)</option>
                  <option value="Graduate / Job Seeker">Graduate / Job Seeker</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="new-student-confusion" className="block text-xs font-medium text-slate-700">
                  What is your main question or career goal?
                </label>
                <textarea
                  id="new-student-confusion"
                  rows={3}
                  value={newConfusion}
                  onChange={(e) => setNewConfusion(e.target.value)}
                  placeholder="e.g., I'm in Class 10 and unsure what stream to pick..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewStudentOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Create & Begin Discovery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
