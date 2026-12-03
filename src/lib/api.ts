import {
  ChatMessage,
  DiscoveryResult,
  InterviewEvaluation,
  OpportunityFitAnalysis,
  OpportunityItem,
  ProjectBlueprint,
  ResumeOptimization,
  RoadmapPhase,
  SkillItem,
  AlternativePath,
  ProposedAgentAction,
  SkillChallenge,
  SkillChallengeEvaluation,
  StudentProfile,
  WeeklyPlan,
} from '../types/career';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function buildStudentContextSnapshot(profile: StudentProfile) {
  const allMilestones = profile.phases.flatMap((p) => p.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).map((m) => m.title);
  const remainingMilestones = allMilestones.filter((m) => !m.completed).map((m) => m.title);
  const masteredSkills = profile.skills.filter((s) => s.mastered).map((s) => s.name);
  const missingSkills = profile.skills.filter((s) => !s.mastered).map((s) => s.name);

  return {
    name: profile.name,
    stage: profile.stage,
    streamOrMajor: profile.streamOrMajor,
    targetCareer: profile.targetCareer,
    weeklyHours: profile.weeklyHours,
    currentSkills: profile.currentSkills,
    masteredSkills,
    missingSkills,
    completedMilestonesCount: completedMilestones.length,
    totalMilestonesCount: allMilestones.length,
    nextMilestones: remainingMilestones.slice(0, 4),
    projects: profile.projects.map((p) => ({
      title: p.title,
      status: p.status || 'planned',
      techStack: p.techStack,
    })),
    trackedOpportunities: Object.entries(profile.applicationStatuses)
      .filter(([, status]) => status !== 'none')
      .map(([id, status]) => ({ id, status })),
  };
}

export async function discoverCareersApi(payload: {
  stage: string;
  confusion: string;
  interests: string[];
  subjects: string[];
  workStyle: string;
}): Promise<DiscoveryResult> {
  return postJson<DiscoveryResult>('/api/career/discover', payload);
}

export async function generateRoadmapApi(payload: {
  targetCareer: string;
  stage: string;
  currentSkills: string[];
  weeklyHours: number;
}): Promise<{
  roadmapSummary: string;
  phases: RoadmapPhase[];
  skills: SkillItem[];
  alternativePaths: AlternativePath[];
}> {
  return postJson('/api/career/roadmap', payload);
}

export async function generateProjectsApi(payload: {
  targetCareer: string;
  stage: string;
  currentSkills: string[];
  interestTheme: string;
}): Promise<{ projects: ProjectBlueprint[] }> {
  return postJson('/api/career/projects', payload);
}

export async function generateWeeklyPlanApi(profile: StudentProfile): Promise<WeeklyPlan> {
  return postJson<WeeklyPlan>('/api/career/weekly-plan', {
    context: buildStudentContextSnapshot(profile),
  });
}

export async function sendAgentMessageApi(
  profile: StudentProfile,
  message: string,
  history: ChatMessage[]
): Promise<{ reply: string; proposedActions: ProposedAgentAction[] }> {
  return postJson<{ reply: string; proposedActions: ProposedAgentAction[] }>(
    '/api/career/agent-chat',
    {
      message,
      history: history.map((m) => ({ role: m.role, content: m.content })),
      context: buildStudentContextSnapshot(profile),
    }
  );
}

export async function generateSkillChallengeApi(payload: {
  skillName: string;
  stage: string;
  targetCareer: string;
}): Promise<SkillChallenge> {
  return postJson<SkillChallenge>('/api/career/skill-challenge', {
    mode: 'generate',
    ...payload,
  });
}

export async function evaluateSkillChallengeApi(payload: {
  skillName: string;
  stage: string;
  challengePrompt: string;
  studentAnswer: string;
}): Promise<SkillChallengeEvaluation> {
  return postJson<SkillChallengeEvaluation>('/api/career/skill-challenge', {
    mode: 'evaluate',
    ...payload,
  });
}

export async function optimizeIdentityApi(payload: {
  targetRole: string;
  stage: string;
  skills: string[];
  projects: string[];
  draftBio: string;
  draftBullets: string;
}): Promise<ResumeOptimization> {
  return postJson<ResumeOptimization>('/api/career/identity-coach', {
    mode: 'resume',
    ...payload,
  });
}

export async function evaluateInterviewApi(payload: {
  targetRole: string;
  stage: string;
  question: string;
  answer: string;
}): Promise<InterviewEvaluation> {
  return postJson<InterviewEvaluation>('/api/career/identity-coach', {
    mode: 'interview',
    ...payload,
  });
}

export async function analyzeOpportunityFitApi(
  opportunity: OpportunityItem,
  profile: StudentProfile
): Promise<OpportunityFitAnalysis> {
  return postJson<OpportunityFitAnalysis>('/api/career/match-opportunity', {
    opportunity,
    studentContext: buildStudentContextSnapshot(profile),
  });
}
