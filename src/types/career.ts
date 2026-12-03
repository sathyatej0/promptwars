export type StudentStage =
  | 'Class 10 (Completed)'
  | 'Class 12 / Intermediate'
  | 'Undergraduate (Year 1–2)'
  | 'Undergraduate (Year 3–4)'
  | 'Graduate / Job Seeker';

export type WorkspaceTab =
  | 'overview'
  | 'discovery'
  | 'roadmap'
  | 'projects'
  | 'opportunities'
  | 'identity';

export interface CareerOption {
  id: string;
  title: string;
  tagline: string;
  fitReason: string;
  demandOutlook: string;
  streamOrDegreePath: string;
  starterSkills: string[];
  entryRoles: string[];
  firstThreeActions: string[];
}

export interface DiscoveryResult {
  summaryDiagnosis: string;
  recommendedStreamOrDegree: string;
  careers: CareerOption[];
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  description: string;
  category: 'academic' | 'skill' | 'project' | 'opportunity' | string;
  completed?: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseTitle: string;
  timeframe: string;
  focus: string;
  milestones: RoadmapMilestone[];
}

export interface SkillItem {
  id: string;
  name: string;
  priority: 'core' | 'supporting' | string;
  whyNeeded: string;
  dailyMicroTask: string;
  resourceTitle: string;
  resourcePlatform: string;
  mastered?: boolean;
}

export interface AlternativePath {
  title: string;
  overlapReason: string;
}

export interface ProjectBlueprint {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Capstone' | string;
  problemStatement: string;
  techStack: string[];
  buildSteps: string[];
  openSourceHook: string;
  githubReadmeSummary: string;
  status?: 'planned' | 'in_progress' | 'shipped';
  completedSteps?: number[];
  repoUrl?: string;
}

export type OpportunityCategory =
  | 'Hackathon'
  | 'Internship'
  | 'Fellowship'
  | 'Competition'
  | 'Workshop';

export type ApplicationStatus = 'none' | 'saved' | 'applied' | 'interview' | 'offer';

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  eligibility: string;
  stageScope: ('Class 10–12' | 'Undergraduate' | 'Graduate')[];
  deadline: string;
  format: string;
  reward: string;
  skillsRequired: string[];
  summary: string;
}

export interface OpportunityFitAnalysis {
  fitLabel: string;
  fitSummary: string;
  matchingStrengths: string[];
  gapsToClose: string[];
  tailoredPitch: string;
}

export interface WeeklyTask {
  dayLabel: string;
  task: string;
  category: string;
  duration: string;
  done?: boolean;
}

export interface WeeklyPlan {
  headline: string;
  nextBestAction: {
    title: string;
    reason: string;
    estimatedMinutes: number;
    targetTab: WorkspaceTab | string;
  };
  weeklyTasks: WeeklyTask[];
  opportunityAdvice: string;
}

export interface ProposedAgentAction {
  id: string;
  type: 'add_milestone' | 'add_skill' | 'navigate' | string;
  label: string;
  title?: string;
  description?: string;
  targetTab?: string;
  applied?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  proposedActions?: ProposedAgentAction[];
}

export interface SkillChallenge {
  title: string;
  prompt: string;
  hint: string;
}

export interface SkillChallengeEvaluation {
  passed: boolean;
  feedback: string;
  modelSolution: string;
}

export interface ResumeOptimization {
  improvedHeadline: string;
  improvedSummary: string;
  upgradedBullets: string[];
  linkedinTips: string[];
  atsKeywords: string[];
}

export interface InterviewEvaluation {
  readinessLevel: string;
  feedbackSummary: string;
  strengths: string[];
  improvements: string[];
  sampleBetterAnswer: string;
  followUpQuestion: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  stage: StudentStage;
  location: string;
  weeklyHours: number;
  targetCareer: string;
  streamOrMajor: string;
  interests: string[];
  subjects: string[];
  workStyle: string;
  confusionStatement: string;
  currentSkills: string[];
  githubHandle: string;
  linkedinHeadline: string;
  bioDraft: string;
  experienceBulletsDraft: string;
  discovery: DiscoveryResult | null;
  roadmapSummary: string;
  phases: RoadmapPhase[];
  skills: SkillItem[];
  alternativePaths: AlternativePath[];
  projects: ProjectBlueprint[];
  applicationStatuses: Record<string, ApplicationStatus>;
  weeklyPlan: WeeklyPlan | null;
  agentMessages: ChatMessage[];
}
