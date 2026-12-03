import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is missing. Please add your Gemini API key in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function safeString(val: unknown, maxLen = 2000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function safeStringArray(val: unknown, maxItems = 25, maxLen = 200): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function handleAiError(res: express.Response, err: unknown) {
  console.error('Gemini API error:', err);
  const message = err instanceof Error ? err.message : 'Unexpected server error while contacting AI service.';
  if (message.includes('GEMINI_API_KEY')) {
    return res.status(503).json({ error: message });
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({ error: 'AI service quota temporarily reached. Please wait a moment and try again.' });
  }
  return res.status(500).json({ error: message });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// 1. Career Discovery & Stream/Path Assessment
app.post('/api/career/discover', async (req, res) => {
  try {
    const stage = safeString(req.body?.stage, 120);
    const confusion = safeString(req.body?.confusion, 1500);
    const interests = safeStringArray(req.body?.interests, 15, 100);
    const subjects = safeStringArray(req.body?.subjects, 15, 100);
    const workStyle = safeString(req.body?.workStyle, 300);

    if (!stage || (!confusion && interests.length === 0)) {
      return res.status(400).json({ error: 'Please provide your current academic stage and at least one interest or question.' });
    }

    const ai = getAiClient();
    const prompt = `You are a thoughtful, practical personal career advisor guiding a student in India/global education.
Student Profile:
- Academic Stage: ${stage}
- Favorite Subjects: ${subjects.join(', ') || 'Not specified'}
- Interests & Curiosities: ${interests.join(', ') || 'Not specified'}
- Preferred Work Style: ${workStyle || 'Balanced mix of learning and building'}
- Student's Own Words / Confusion: "${confusion || 'I am not sure which stream, skills, or career fits me best.'}"

Give clear, grounded, non-generic career clarity tailored specifically to their stage (${stage}). If they are Class 10 or Class 12, explicitly guide them on which stream (PCM, PCB, Commerce, Humanities, Design/Vocational) and undergraduate degrees make sense. If they are in college or graduating, focus on specialization, skills, and entry paths. Recommend 3 distinct, realistic career paths (including at least 1 emerging/modern field where relevant). Keep advice concrete and encouraging.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryDiagnosis: { type: Type.STRING },
            recommendedStreamOrDegree: { type: Type.STRING },
            careers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  tagline: { type: Type.STRING },
                  fitReason: { type: Type.STRING },
                  demandOutlook: { type: Type.STRING },
                  streamOrDegreePath: { type: Type.STRING },
                  starterSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                  entryRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
                  firstThreeActions: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  'id',
                  'title',
                  'tagline',
                  'fitReason',
                  'demandOutlook',
                  'streamOrDegreePath',
                  'starterSkills',
                  'entryRoles',
                  'firstThreeActions',
                ],
              },
            },
          },
          required: ['summaryDiagnosis', 'recommendedStreamOrDegree', 'careers'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    handleAiError(res, err);
  }
});

// 2. Personalized Career Roadmap & Skill-Gap Plan
app.post('/api/career/roadmap', async (req, res) => {
  try {
    const targetCareer = safeString(req.body?.targetCareer, 160);
    const stage = safeString(req.body?.stage, 120);
    const currentSkills = safeStringArray(req.body?.currentSkills, 25, 100);
    const weeklyHours = Number(req.body?.weeklyHours) || 8;

    if (!targetCareer || !stage) {
      return res.status(400).json({ error: 'Target career and academic stage are required.' });
    }

    const ai = getAiClient();
    const prompt = `Build an actionable, step-by-step career roadmap and upskilling plan for this student:
- Target Career: ${targetCareer}
- Current Stage: ${stage}
- Current Skills: ${currentSkills.join(', ') || 'Starting from scratch'}
- Study Time Available: ${Math.min(Math.max(weeklyHours, 2), 40)} hours/week

Create:
1) 4 sequential phases appropriate to their stage (e.g., if Class 10, start with Stream & Foundation, then Core Concepts, then Mini-Builds, then Competitions & Portfolio; if College, start with Core Stack, Applied Projects, Hackathons & Open Source, Internship & Placement Prep). Each phase should have 3 concrete milestones.
2) 6 essential skills with priority ('core' or 'supporting'), why it matters, a 30-minute daily micro-task, and a specific real-world course/resource name and platform (e.g., CS50, NPTEL, freeCodeCamp, Kaggle Learn, MDN, MIT OCW, Coursera).
3) 2 alternative/adjacent career pathways if their interests evolve.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roadmapSummary: { type: Type.STRING },
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  phaseTitle: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        category: { type: Type.STRING },
                      },
                      required: ['id', 'title', 'description', 'category'],
                    },
                  },
                },
                required: ['id', 'phaseTitle', 'timeframe', 'focus', 'milestones'],
              },
            },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  whyNeeded: { type: Type.STRING },
                  dailyMicroTask: { type: Type.STRING },
                  resourceTitle: { type: Type.STRING },
                  resourcePlatform: { type: Type.STRING },
                },
                required: ['id', 'name', 'priority', 'whyNeeded', 'dailyMicroTask', 'resourceTitle', 'resourcePlatform'],
              },
            },
            alternativePaths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  overlapReason: { type: Type.STRING },
                },
                required: ['title', 'overlapReason'],
              },
            },
          },
          required: ['roadmapSummary', 'phases', 'skills', 'alternativePaths'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    handleAiError(res, err);
  }
});

// 3. Project Blueprints & Open-Source Ideas
app.post('/api/career/projects', async (req, res) => {
  try {
    const targetCareer = safeString(req.body?.targetCareer, 160);
    const stage = safeString(req.body?.stage, 120);
    const currentSkills = safeStringArray(req.body?.currentSkills, 20, 100);
    const interestTheme = safeString(req.body?.interestTheme, 200);

    if (!targetCareer) {
      return res.status(400).json({ error: 'Target career is required to generate project ideas.' });
    }

    const ai = getAiClient();
    const prompt = `Recommend 3 practical, portfolio-worthy project blueprints tailored for:
- Target Career: ${targetCareer}
- Stage: ${stage || 'Student'}
- Current Skills: ${currentSkills.join(', ') || 'Beginner fundamentals'}
- Theme/Interest: ${interestTheme || 'Real-world student or community impact'}

Avoid generic to-do list or weather app clichés. Make each project realistic for their current stage, include 4 concrete build steps, an open-source contribution or GitHub angle, and a concise README outline.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  level: { type: Type.STRING },
                  problemStatement: { type: Type.STRING },
                  techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                  buildSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                  openSourceHook: { type: Type.STRING },
                  githubReadmeSummary: { type: Type.STRING },
                },
                required: [
                  'id',
                  'title',
                  'level',
                  'problemStatement',
                  'techStack',
                  'buildSteps',
                  'openSourceHook',
                  'githubReadmeSummary',
                ],
              },
            },
          },
          required: ['projects'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    handleAiError(res, err);
  }
});

// 4. Personal AI Career Agent: Weekly Action Plan
app.post('/api/career/weekly-plan', async (req, res) => {
  try {
    const context = req.body?.context;
    if (!context || typeof context !== 'object') {
      return res.status(400).json({ error: 'Student workspace context is required.' });
    }

    const ai = getAiClient();
    const prompt = `You are the Personal AI Career Agent inside Compass Career OS.
Analyze this student's complete live state and synthesize a personalized Weekly Career Action Plan:
${JSON.stringify(context).slice(0, 6000)}

Produce:
- headline: crisp 1-line focus for this week
- nextBestAction: the single highest-leverage thing they should do TODAY (with reason, estimatedMinutes, and targetTab among: 'discovery', 'roadmap', 'projects', 'opportunities', 'identity')
- weeklyTasks: 5 realistic tasks balanced across learning, building, and opportunity/application prep (using their stated weeklyHours)
- opportunityAdvice: concrete recommendation referencing their saved or matching opportunities/deadlines.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            nextBestAction: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                reason: { type: Type.STRING },
                estimatedMinutes: { type: Type.INTEGER },
                targetTab: { type: Type.STRING },
              },
              required: ['title', 'reason', 'estimatedMinutes', 'targetTab'],
            },
            weeklyTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayLabel: { type: Type.STRING },
                  task: { type: Type.STRING },
                  category: { type: Type.STRING },
                  duration: { type: Type.STRING },
                },
                required: ['dayLabel', 'task', 'category', 'duration'],
              },
            },
            opportunityAdvice: { type: Type.STRING },
          },
          required: ['headline', 'nextBestAction', 'weeklyTasks', 'opportunityAdvice'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    handleAiError(res, err);
  }
});

// 5. Personal AI Career Companion Chat (with User-Approved Proposed Actions)
app.post('/api/career/agent-chat', async (req, res) => {
  try {
    const message = safeString(req.body?.message, 2000);
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
    const context = req.body?.context ?? {};

    if (!message) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const ai = getAiClient();
    const systemInstruction = `You are Compass, a personal AI career companion guiding a student step by step from career confusion to clarity.
Live Student Workspace Context:
${JSON.stringify(context).slice(0, 5000)}

Rules:
- Never give generic boilerplate. Reference the student's actual stage, target career, skill gaps, projects, and upcoming deadlines.
- Keep "reply" concise (under 200 words), clear, and actionable.
- Optionally suggest 1 or 2 concrete "proposedActions" the student can approve with one click to update their Career OS workspace:
  - type "add_milestone": add a concrete milestone to Phase 1 of their roadmap (provide title and description)
  - type "add_skill": add a missing skill to their learning plan (provide title, dailyTask)
  - type "navigate": send them straight to a workspace tab (targetTab among: "discovery", "roadmap", "projects", "opportunities", "identity")
Only propose actions that directly help their question—leave proposedActions empty if pure advice is better.`;

    const transcript = history
      .map((m: { role?: string; content?: string }) => `${m.role === 'assistant' ? 'Compass' : 'Student'}: ${safeString(m.content, 1000)}`)
      .join('\n');

    const fullPrompt = transcript ? `${transcript}\nStudent: ${message}\nCompass:` : message;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: fullPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            proposedActions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  label: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  targetTab: { type: Type.STRING },
                },
                required: ['id', 'type', 'label'],
              },
            },
          },
          required: ['reply', 'proposedActions'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({
      reply: parsed.reply ?? 'Let us focus on your next clear milestone.',
      proposedActions: Array.isArray(parsed.proposedActions) ? parsed.proposedActions : [],
    });
  } catch (err) {
    handleAiError(res, err);
  }
});

// 6. Identity Coach: Resume/LinkedIn Optimizer & Mock Interview Simulator
app.post('/api/career/identity-coach', async (req, res) => {
  try {
    const mode = safeString(req.body?.mode, 30);
    const targetRole = safeString(req.body?.targetRole, 160);
    const stage = safeString(req.body?.stage, 120);

    const ai = getAiClient();

    if (mode === 'resume') {
      const skills = safeStringArray(req.body?.skills, 25, 80);
      const projects = safeStringArray(req.body?.projects, 10, 300);
      const draftBio = safeString(req.body?.draftBio, 1000);
      const draftBullets = safeString(req.body?.draftBullets, 1500);

      const prompt = `Optimize this student's professional identity for the role "${targetRole || 'Early-Career Technologist'}" (Stage: ${stage || 'Student'}):
- Skills: ${skills.join(', ')}
- Projects: ${projects.join(' | ')}
- Current Bio/Summary: "${draftBio}"
- Current Experience/Project Bullets: "${draftBullets}"

Rewrite into recruiter-ready, honest, outcome-oriented phrasing appropriate for their real stage (do not invent fake metrics; use [X%] placeholders only where appropriate or focus on concrete technical actions).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              improvedHeadline: { type: Type.STRING },
              improvedSummary: { type: Type.STRING },
              upgradedBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              linkedinTips: { type: Type.ARRAY, items: { type: Type.STRING } },
              atsKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['improvedHeadline', 'improvedSummary', 'upgradedBullets', 'linkedinTips', 'atsKeywords'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    }

    if (mode === 'interview') {
      const question = safeString(req.body?.question, 500);
      const answer = safeString(req.body?.answer, 2000);

      if (!question || !answer) {
        return res.status(400).json({ error: 'Interview question and your answer are required.' });
      }

      const prompt = `You are a supportive technical/career interviewer coaching a student (${stage || 'Student'}) preparing for "${targetRole || 'Internship / Entry Role'}".
Interview Question: "${question}"
Student's Answer: "${answer}"

Evaluate the answer constructively, highlight what worked, identify missing clarity or structure (e.g. STAR method or technical depth), provide a strong sample answer, and give a relevant follow-up interview question.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              readinessLevel: { type: Type.STRING },
              feedbackSummary: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              sampleBetterAnswer: { type: Type.STRING },
              followUpQuestion: { type: Type.STRING },
            },
            required: [
              'readinessLevel',
              'feedbackSummary',
              'strengths',
              'improvements',
              'sampleBetterAnswer',
              'followUpQuestion',
            ],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    }

    return res.status(400).json({ error: 'Invalid mode. Use "resume" or "interview".' });
  } catch (err) {
    handleAiError(res, err);
  }
});

// 7. Opportunity & Role Fit Analyzer
app.post('/api/career/match-opportunity', async (req, res) => {
  try {
    const opportunity = req.body?.opportunity;
    const studentContext = req.body?.studentContext;

    if (!opportunity || !studentContext) {
      return res.status(400).json({ error: 'Opportunity and student context are required.' });
    }

    const ai = getAiClient();
    const prompt = `Analyze how well this student fits the following opportunity and help them prepare to apply:
Opportunity: ${JSON.stringify(opportunity).slice(0, 1500)}
Student Context: ${JSON.stringify(studentContext).slice(0, 2500)}

Provide:
- fitLabel: one of "Strong Match", "Stretch Goal (Close 1–2 Gaps)", or "Early Preparation"
- fitSummary: honest 2-sentence explanation of eligibility & alignment
- matchingStrengths: 3 reasons they already qualify or stand out
- gapsToClose: 2-3 specific skills or artifacts to build before applying
- tailoredPitch: a crisp 3-sentence application note or hackathon pitch customized to them.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fitLabel: { type: Type.STRING },
            fitSummary: { type: Type.STRING },
            matchingStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            gapsToClose: { type: Type.ARRAY, items: { type: Type.STRING } },
            tailoredPitch: { type: Type.STRING },
          },
          required: ['fitLabel', 'fitSummary', 'matchingStrengths', 'gapsToClose', 'tailoredPitch'],
        },
      },
    });

    res.json(JSON.parse((response.text ?? '{}').trim()));
  } catch (err) {
    handleAiError(res, err);
  }
});

// 8. Interactive Skill Practice Assignment & Assessment
app.post('/api/career/skill-challenge', async (req, res) => {
  try {
    const mode = safeString(req.body?.mode, 20);
    const skillName = safeString(req.body?.skillName, 160);
    const stage = safeString(req.body?.stage, 120);
    const targetCareer = safeString(req.body?.targetCareer, 160);

    if (!skillName) {
      return res.status(400).json({ error: 'Skill name is required.' });
    }

    const ai = getAiClient();

    if (mode === 'generate') {
      const prompt = `Create a practical, bite-sized 10-minute assignment or coding/reasoning check for a student:
- Skill: ${skillName}
- Stage: ${stage || 'Student'}
- Target Career: ${targetCareer || 'Early-career builder'}

Make the prompt concrete (either a short code snippet/query/logic task or a realistic mini-design scenario) that can be answered in 3–8 lines.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
              hint: { type: Type.STRING },
            },
            required: ['title', 'prompt', 'hint'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    }

    if (mode === 'evaluate') {
      const challengePrompt = safeString(req.body?.challengePrompt, 1200);
      const studentAnswer = safeString(req.body?.studentAnswer, 2000);
      if (!challengePrompt || !studentAnswer) {
        return res.status(400).json({ error: 'Challenge prompt and your solution are required.' });
      }

      const prompt = `Evaluate this student's practical answer for "${skillName}" (${stage || 'Student'}):
Challenge: "${challengePrompt}"
Student Solution: "${studentAnswer}"

Be encouraging yet accurate. Set "passed" to true if they demonstrate core understanding, and give a concise explanation plus a clean reference solution.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              passed: { type: Type.BOOLEAN },
              feedback: { type: Type.STRING },
              modelSolution: { type: Type.STRING },
            },
            required: ['passed', 'feedback', 'modelSolution'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    }

    return res.status(400).json({ error: 'Invalid mode. Use "generate" or "evaluate".' });
  } catch (err) {
    handleAiError(res, err);
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Compass Career OS server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
