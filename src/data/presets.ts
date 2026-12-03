import { StudentProfile } from '../types/career';

export const STUDENT_PRESETS: StudentProfile[] = [
  {
    id: 'aarav-class10',
    name: 'Aarav Sharma',
    avatarUrl: '/src/assets/images/student_avatar_aarav_1796290971909.jpg',
    stage: 'Class 10 (Completed)',
    location: 'Pune, India',
    weeklyHours: 8,
    targetCareer: 'Interactive Software & AI Product Builder',
    streamOrMajor: 'Undecided — Exploring PCM + Computer Science vs Design',
    interests: ['Logic Puzzles', 'Game Mechanics', 'Clean App Design', 'AI Tools'],
    subjects: ['Mathematics', 'Computer Applications', 'Visual Art'],
    workStyle: 'Hands-on building mixed with visual problem solving',
    confusionStatement:
      "I just finished Class 10. I love logic puzzles, modding games, and sketching app screens—but I don't know which stream to choose after 10th, what skills to learn, what projects to build, or how to prepare for internships later.",
    currentSkills: ['Basic Scratch / Logic', 'School Mathematics', 'Figma Sketching'],
    githubHandle: 'aarav-builds',
    linkedinHeadline: 'Class 11 Incoming Student · Exploring Software Engineering & Interactive Design',
    bioDraft:
      'Class 10 graduate curious about how software products and games work. Currently building small Python logic games and learning interface design.',
    experienceBulletsDraft:
      'Built a 2D maze solver in school computer lab.\nDesigned wireframe screens for our school science fair exhibition.',
    discovery: {
      summaryDiagnosis:
        'You combine analytical pattern-finding (logic puzzles, game mechanics) with visual empathy (sketching interfaces). Instead of forcing a rigid choice between "only coding" or "only design", you fit modern hybrid roles where engineering meets product craft.',
      recommendedStreamOrDegree:
        'Choose Science with PCM + Computer Science (or Python/IP) in Class 11–12. It keeps both B.Tech Computer Science and B.Des Product/Interaction Design doors wide open while sharpening the math behind games and AI.',
      careers: [
        {
          id: 'interactive-ai-builder',
          title: 'Interactive Software & AI Product Builder',
          tagline: 'Build smart web apps, tools, and interactive user experiences end-to-end.',
          fitReason: 'Combines your love for logical rules with designing interfaces people enjoy using.',
          demandOutlook: 'High demand across product startups, EdTech, and AI-native teams.',
          streamOrDegreePath: 'Class 11–12 PCM + CS -> B.Tech CSE or B.Des + CS Minor',
          starterSkills: ['Python Fundamentals', 'HTML/CSS & JavaScript', 'Git & GitHub', 'UI Wireframing'],
          entryRoles: ['Frontend Engineering Intern', 'Product Engineer', 'Creative Technologist'],
          firstThreeActions: [
            'Lock in Class 11 PCM + Computer Science subject combination.',
            'Complete a 3-week Python fundamentals sprint building 2 mini logic games.',
            'Publish your first GitHub repository and enter the Young Makers Ideathon.',
          ],
        },
        {
          id: 'game-simulation-dev',
          title: 'Game Systems & Simulation Engineer',
          tagline: 'Design physics, AI behaviors, and interactive 2D/3D worlds.',
          fitReason: 'Channels your curiosity about game mechanics and structured math puzzles.',
          demandOutlook: 'Growing across gaming studios, AR/VR training, and interactive education.',
          streamOrDegreePath: 'Class 11–12 PCM + CS -> B.Tech CSE / Computer Graphics',
          starterSkills: ['Linear Algebra Basics', 'Python / C#', 'Godot or Unity 2D', 'State Machines'],
          entryRoles: ['Junior Gameplay Programmer', 'Simulation Developer'],
          firstThreeActions: [
            'Build a grid-based puzzle game in Python or Godot in 14 days.',
            'Learn how coordinate geometry powers 2D movement.',
            'Join a beginner weekend game jam to ship with a small team.',
          ],
        },
        {
          id: 'ux-product-engineer',
          title: 'UX Engineer & Human-Centered Designer',
          tagline: 'Bridge user research, visual design systems, and real frontend code.',
          fitReason: 'Fits your instinct for sketching interfaces while understanding how things work under the hood.',
          demandOutlook: 'Strong growth as AI tools raise the bar for thoughtful human interfaces.',
          streamOrDegreePath: 'Class 11–12 PCM or Humanities+Math -> B.Des (NID/IIT UCEED) or B.Tech',
          starterSkills: ['Figma Components', 'HTML/CSS', 'Accessibility', 'User Interviews'],
          entryRoles: ['Product Design Intern', 'UX Engineering Apprentice'],
          firstThreeActions: [
            'Redesign 3 confusing screens from an app you use daily and explain why.',
            'Convert one Figma mockup into a real responsive webpage.',
            'Explore UCEED design aptitude sample puzzles for 30 minutes twice a week.',
          ],
        },
      ],
    },
    roadmapSummary:
      'A calm, structured 4-stage transition from Class 10 confusion into Class 11–12 clarity, real coding fluency, and your first portfolio projects.',
    phases: [
      {
        id: 'phase-1',
        phaseTitle: 'Phase 1: Stream Clarity & Foundation',
        timeframe: 'Weeks 1–4',
        focus: 'Choose your Class 11–12 subjects confidently and set up your builder toolkit.',
        milestones: [
          {
            id: 'm-1',
            title: 'Finalize Class 11 Stream (PCM + Computer Science)',
            description: 'Confirm Mathematics, Physics, Chemistry, and Computer Science/IP to keep engineering and design degrees open.',
            category: 'academic',
            completed: true,
          },
          {
            id: 'm-2',
            title: 'Set up GitHub account & VS Code environment',
            description: 'Create your clean developer profile and commit your first practice script.',
            category: 'skill',
            completed: true,
          },
          {
            id: 'm-3',
            title: 'Complete Python Variables, Loops & Functions',
            description: 'Master core programming logic through 15 small puzzle exercises.',
            category: 'skill',
            completed: false,
          },
        ],
      },
      {
        id: 'phase-2',
        phaseTitle: 'Phase 2: First Interactive Builds',
        timeframe: 'Months 2–4',
        focus: 'Turn theory into 2 tangible projects you can show teachers, peers, and competitions.',
        milestones: [
          {
            id: 'm-4',
            title: 'Build a CLI Study & Quiz Companion in Python',
            description: 'Store flashcards in JSON, track weak topics, and push with a clean README.',
            category: 'project',
            completed: false,
          },
          {
            id: 'm-5',
            title: 'Learn HTML, CSS & Responsive Layout Basics',
            description: 'Build a personal 1-page site showcasing your school projects and notes.',
            category: 'skill',
            completed: false,
          },
          {
            id: 'm-6',
            title: 'Submit to National Young Makers Ideathon',
            description: 'Package a real school or community problem solution with wireframes and a working demo.',
            category: 'opportunity',
            completed: false,
          },
        ],
      },
      {
        id: 'phase-3',
        phaseTitle: 'Phase 3: Portfolio & Community',
        timeframe: 'Months 5–9',
        focus: 'Build deeper web + AI projects and earn early external validation.',
        milestones: [
          {
            id: 'm-7',
            title: 'Ship a Browser-Based Logic Puzzle or Math Visualizer',
            description: 'Combine JavaScript canvas or React with your love for visual mechanics.',
            category: 'project',
            completed: false,
          },
          {
            id: 'm-8',
            title: 'Apply to INSPIRE Junior STEM Fellowship',
            description: 'Use your GitHub projects and school math curiosity in your statement of purpose.',
            category: 'opportunity',
            completed: false,
          },
        ],
      },
      {
        id: 'phase-4',
        phaseTitle: 'Phase 4: Degree Prep & Early Apprenticeships',
        timeframe: 'Class 12 & College Entry',
        focus: 'Connect academic exam prep with a real proof-of-work portfolio.',
        milestones: [
          {
            id: 'm-9',
            title: 'Shortlist JEE / UCEED / State CS Entrance Milestones',
            description: 'Balance board and entrance study blocks without dropping weekly building habits.',
            category: 'academic',
            completed: false,
          },
          {
            id: 'm-10',
            title: 'Make your first Open Source Documentation/UI PR',
            description: 'Participate in a beginner-friendly FOSS workshop and merge a real pull request.',
            category: 'opportunity',
            completed: false,
          },
        ],
      },
    ],
    skills: [
      {
        id: 'sk-python',
        name: 'Python Programming Logic',
        priority: 'core',
        whyNeeded: 'Fastest language to turn logical puzzles into real programs and later explore AI.',
        dailyMicroTask: 'Solve 2 small loop/list problems or trace 20 lines of code.',
        resourceTitle: 'CS50P: Introduction to Programming with Python',
        resourcePlatform: 'Harvard / edX (Free)',
        mastered: true,
      },
      {
        id: 'sk-git',
        name: 'Git & GitHub Workflow',
        priority: 'core',
        whyNeeded: 'Turns private school exercises into a public, verifiable portfolio.',
        dailyMicroTask: 'Commit today’s code changes with a clear 1-line message.',
        resourceTitle: 'Git & GitHub Crash Course for Beginners',
        resourcePlatform: 'freeCodeCamp',
        mastered: false,
      },
      {
        id: 'sk-web',
        name: 'HTML, CSS & JavaScript Foundations',
        priority: 'core',
        whyNeeded: 'Lets anyone click and test your ideas right in a browser.',
        dailyMicroTask: 'Build one small UI card or interactive button state without copying blindly.',
        resourceTitle: 'Responsive Web Design & JS Basics',
        resourcePlatform: 'MDN Web Docs / The Odin Project',
        mastered: false,
      },
      {
        id: 'sk-figma',
        name: 'Product Wireframing & UI Clarity',
        priority: 'supporting',
        whyNeeded: 'Helps you sketch clear screens before writing a single line of code.',
        dailyMicroTask: 'Sketch one screen flow in Figma or on paper with clear user steps.',
        resourceTitle: 'Figma for Beginners UI Design',
        resourcePlatform: 'Figma Official Learn',
        mastered: true,
      },
      {
        id: 'sk-math',
        name: 'Discrete Math & Coordinate Logic',
        priority: 'supporting',
        whyNeeded: 'Underpins algorithms, game physics, and machine learning later.',
        dailyMicroTask: 'Practice 3 logic/probability puzzles alongside Class 11 math.',
        resourceTitle: 'Essence of Linear Algebra & Logic Puzzles',
        resourcePlatform: 'Khan Academy / 3Blue1Brown',
        mastered: false,
      },
    ],
    alternativePaths: [
      {
        title: 'Product & Interaction Design (B.Des)',
        overlapReason: 'If you realize you prefer user research and visual craft over heavy backend math.',
      },
      {
        title: 'Data Science & Quantitative Computing',
        overlapReason: 'If you discover you enjoy statistics, probability, and pattern analysis most.',
      },
    ],
    projects: [
      {
        id: 'proj-study-quest',
        title: 'Smart Class 11 Revision & Mistake Log CLI',
        level: 'Beginner',
        problemStatement:
          'High school students repeat the same math and physics mistakes because notes stay buried in notebooks.',
        techStack: ['Python', 'JSON Storage', 'GitHub'],
        buildSteps: [
          'Create a Python script to log topic name, mistake reason, and confidence level.',
          'Add spaced-repetition filtering so weak topics surface automatically after 3 days.',
          'Export a weekly Markdown summary you can review before Sunday tests.',
          'Write a clean GitHub README with sample terminal screenshots.',
        ],
        openSourceHook: 'Publish templates for CBSE/ICSE Physics & Math chapter tags so classmates can fork it.',
        githubReadmeSummary:
          'A lightweight terminal study companion that tracks recurring exam mistakes and schedules targeted 15-minute revision blocks.',
        status: 'in_progress',
        completedSteps: [0, 1],
      },
      {
        id: 'proj-visual-pathfinder',
        title: 'Interactive Grid Maze & Algorithm Visualizer',
        level: 'Intermediate',
        problemStatement:
          'Graphs and shortest-path logic feel abstract in textbooks until students can draw walls and watch algorithms explore.',
        techStack: ['HTML5', 'CSS Grid', 'TypeScript / JS'],
        buildSteps: [
          'Render an interactive 20x20 clickable grid where users place start, goal, and walls.',
          'Implement Breadth-First Search step-by-step animation with speed control.',
          'Display live step count and path length comparison.',
          'Deploy to GitHub Pages and share the playable link on your portfolio.',
        ],
        openSourceHook: 'Accept community pull requests for new maze presets and A* heuristic modes.',
        githubReadmeSummary:
          'Browser-based pathfinding sandbox turning graph traversal concepts into a visual puzzle playground.',
        status: 'planned',
        completedSteps: [],
      },
    ],
    applicationStatuses: {
      'opp-young-makers-ideathon': 'saved',
      'opp-oss-first-pr-bootcamp': 'saved',
    },
    weeklyPlan: {
      headline: 'Bridge Class 10 curiosity into your first shipped Python tool and Ideathon entry',
      nextBestAction: {
        title: 'Finish Step 3 of your Revision Log CLI and push to GitHub',
        reason: 'Shipping your first working Python repo unlocks eligibility and confidence for the Dec 19 Young Makers Ideathon.',
        estimatedMinutes: 45,
        targetTab: 'projects',
      },
      weeklyTasks: [
        {
          dayLabel: 'Mon · 45m',
          task: 'Complete 4 Python function & dictionary exercises from CS50P Week 2',
          category: 'Learn',
          duration: '45 min',
          done: true,
        },
        {
          dayLabel: 'Wed · 60m',
          task: 'Add Markdown export feature to your Smart Revision Log CLI',
          category: 'Build',
          duration: '60 min',
          done: false,
        },
        {
          dayLabel: 'Fri · 40m',
          task: 'Draft problem statement & 2 wireframes for Young Makers Ideathon',
          category: 'Opportunity',
          duration: '40 min',
          done: false,
        },
        {
          dayLabel: 'Sat · 90m',
          task: 'Attend Open Source First-PR Workshop and practice Git branching',
          category: 'Showcase',
          duration: '90 min',
          done: false,
        },
        {
          dayLabel: 'Sun · 30m',
          task: 'Review Class 11 PCM + CS subject electives checklist with your parent/mentor',
          category: 'Roadmap',
          duration: '30 min',
          done: false,
        },
      ],
      opportunityAdvice:
        'Two beginner-friendly opportunities fit your Class 10–12 stage right now: the Open Source First-PR Workshop (Dec 12) and the Young Makers Ideathon (Dec 19).',
    },
    agentMessages: [
      {
        id: 'msg-1',
        role: 'assistant',
        content:
          "Welcome, Aarav. Finishing Class 10 is one of the best moments to explore without pressure. Based on your interest in logic puzzles and app design, choosing PCM + Computer Science keeps both engineering and design degrees open—while our weekly plan focuses on shipping one small Python project and entering December's beginner Ideathon. What feels most confusing right now?",
        timestamp: 'Just now',
      },
    ],
  },
  {
    id: 'priya-college2',
    name: 'Priya Nair',
    avatarUrl: '/src/assets/images/student_avatar_priya_1796290972849.jpg',
    stage: 'Undergraduate (Year 1–2)',
    location: 'Bengaluru, India',
    weeklyHours: 12,
    targetCareer: 'Applied AI & Data Engineer',
    streamOrMajor: 'B.Tech Computer Science (2nd Year)',
    interests: ['Applied ML', 'Clean Data Pipelines', 'Healthcare Tech', 'Hackathons'],
    subjects: ['Data Structures', 'Probability & Statistics', 'Database Systems'],
    workStyle: 'Structured sprints with real datasets and team hackathons',
    confusionStatement:
      'I know Python basics and college DSA, but tutorials feel endless. Which portfolio projects actually impress internship recruiters, which hackathons fit my level, and what skills am I missing for a summer Applied AI internship?',
    currentSkills: ['Python', 'SQL Basics', 'DSA (Arrays & Trees)', 'NumPy'],
    githubHandle: 'priya-data-lab',
    linkedinHeadline: 'B.Tech CSE Sophomore · Building Applied ML Pipelines & Data Tools',
    bioDraft:
      'Second-year CSE student exploring machine learning and backend data engineering. Looking for summer 2027 internships.',
    experienceBulletsDraft:
      'Completed Coursera ML course and built a Iris dataset notebook.\nMember of college coding club.',
    discovery: {
      summaryDiagnosis:
        'You already have solid Python and DSA fundamentals—your real bottleneck is moving beyond classroom notebooks into end-to-end deployed applications with real APIs, databases, and evaluation metrics.',
      recommendedStreamOrDegree:
        'Stay focused on your B.Tech CSE core while prioritizing Database Management (SQL), Applied Statistics, and 2 deployed AI/data web apps over passive certificate collecting.',
      careers: [
        {
          id: 'applied-ai-eng',
          title: 'Applied AI & Data Engineer',
          tagline: 'Connect clean data pipelines, LLM/ML models, and production APIs.',
          fitReason: 'Matches your Python + SQL foundation and desire to build practical, testable systems.',
          demandOutlook: 'Top internship demand across SaaS, FinTech, and HealthTech teams.',
          streamOrDegreePath: 'B.Tech CSE -> Data + Backend + Applied ML Portfolio',
          starterSkills: ['FastAPI', 'PostgreSQL', 'Pandas & Evaluation', 'Docker Basics'],
          entryRoles: ['Data Engineering Intern', 'Applied AI Intern', 'MLOps Apprentice'],
          firstThreeActions: [
            'Replace toy Kaggle notebooks with a FastAPI + SQL + LLM/ML web app.',
            'Join the Build for Bharat AI Hackathon (Dec 15) to ship under a 48-hour deadline.',
            'Target Kinetix Health Summer Intern application before Dec 22.',
          ],
        },
        {
          id: 'backend-systems-eng',
          title: 'Backend & Distributed Systems Engineer',
          tagline: 'Architect reliable APIs, caching, and high-throughput data services.',
          fitReason: 'Strong leverage from your DSA and SQL coursework.',
          demandOutlook: 'Evergreen core engineering demand with high internship conversion.',
          streamOrDegreePath: 'B.Tech CSE -> Node/Go/Python APIs + Databases + Testing',
          starterSkills: ['REST API Design', 'PostgreSQL Indexing', 'Redis', 'Unit Testing'],
          entryRoles: ['Backend Intern', 'Platform Engineering Intern'],
          firstThreeActions: [
            'Build a rate-limited API service with automated tests.',
            'Practice SQL query optimization on real multi-table schemas.',
          ],
        },
      ],
    },
    roadmapSummary:
      'Bridge the gap from 2nd-year coursework to Summer 2027 internship offers by closing 3 core engineering gaps and shipping 2 end-to-end systems.',
    phases: [
      {
        id: 'p-priya-1',
        phaseTitle: 'Phase 1: Close Internship Skill Gaps',
        timeframe: 'Weeks 1–3',
        focus: 'Move from Jupyter notebooks to real APIs, SQL joins, and clean repositories.',
        milestones: [
          {
            id: 'pm-1',
            title: 'Master Intermediate SQL (Joins, Window Functions, Indexing)',
            description: 'Solve 25 real analytical SQL queries and design a 4-table normalized schema.',
            category: 'skill',
            completed: true,
          },
          {
            id: 'pm-2',
            title: 'Build & Deploy a FastAPI Inference Endpoint',
            description: 'Wrap a structured data + Gemini/ML workflow behind typed JSON endpoints.',
            category: 'skill',
            completed: false,
          },
        ],
      },
      {
        id: 'p-priya-2',
        phaseTitle: 'Phase 2: Flagship Build & Hackathon Proof',
        timeframe: 'Weeks 4–7',
        focus: 'Ship a standout applied AI project and test yourself in a live buildathon.',
        milestones: [
          {
            id: 'pm-3',
            title: 'Ship Clinical Triage or Campus Resource RAG Tool',
            description: 'Include evaluation dataset, latency logs, and live demo link.',
            category: 'project',
            completed: false,
          },
          {
            id: 'pm-4',
            title: 'Compete in Build for Bharat Applied AI Hackathon',
            description: 'Ship with a 2–3 person team before Dec 15 and publish demo video.',
            category: 'opportunity',
            completed: false,
          },
        ],
      },
      {
        id: 'p-priya-3',
        phaseTitle: 'Phase 3: Resume Optimization & Applications',
        timeframe: 'Weeks 8–10',
        focus: 'Convert shipped work into crisp recruiter bullets and apply selectively.',
        milestones: [
          {
            id: 'pm-5',
            title: 'Upgrade Resume & GitHub Profile for Applied AI Roles',
            description: 'Replace generic course bullets with concrete system outcomes.',
            category: 'project',
            completed: false,
          },
          {
            id: 'pm-6',
            title: 'Apply to Summer Applied AI Internships',
            description: 'Submit tailored applications to Kinetix Health Systems and 5 peer startups.',
            category: 'opportunity',
            completed: false,
          },
        ],
      },
    ],
    skills: [
      {
        id: 'ps-sql',
        name: 'SQL & Relational Data Modeling',
        priority: 'core',
        whyNeeded: 'Tested in virtually every data & backend internship screen.',
        dailyMicroTask: 'Write 2 window-function queries on PostgreSQL sample tables.',
        resourceTitle: 'SQLBolt & Mode Intermediate SQL',
        resourcePlatform: 'Mode Analytics',
        mastered: true,
      },
      {
        id: 'ps-fastapi',
        name: 'FastAPI / REST API Engineering',
        priority: 'core',
        whyNeeded: 'Turns models and data scripts into real services frontends can call.',
        dailyMicroTask: 'Add Pydantic validation and clean error responses to one endpoint.',
        resourceTitle: 'FastAPI Official Tutorial',
        resourcePlatform: 'Tiangolo Docs',
        mastered: false,
      },
      {
        id: 'ps-eval',
        name: 'ML & LLM Evaluation Metrics',
        priority: 'core',
        whyNeeded: 'Separates serious AI builders from prompt-only wrappers.',
        dailyMicroTask: 'Write 10 test cases to measure accuracy/precision on your project.',
        resourceTitle: 'Applied ML & Evaluation Guide',
        resourcePlatform: 'Kaggle Learn / DeepLearning.AI',
        mastered: false,
      },
      {
        id: 'ps-docker',
        name: 'Docker & Reproducible Environments',
        priority: 'supporting',
        whyNeeded: 'Ensures your project runs anywhere without dependency breaks.',
        dailyMicroTask: 'Write a clean Dockerfile for your Python backend.',
        resourceTitle: 'Docker Getting Started',
        resourcePlatform: 'Docker Docs',
        mastered: false,
      },
    ],
    alternativePaths: [
      {
        title: 'Product Analytics & Data Science',
        overlapReason: 'Strong fit if you enjoy experimentation, A/B testing, and business metrics.',
      },
      {
        title: 'Full-Stack Software Engineering',
        overlapReason: 'Natural pivot if you enjoy building user-facing React interfaces around APIs.',
      },
    ],
    projects: [
      {
        id: 'pp-rag-notes',
        title: 'Vernacular Lab Report & Medical Triage Explainer',
        level: 'Capstone',
        problemStatement:
          'Patients struggle to interpret dense diagnostic lab PDFs before doctor visits.',
        techStack: ['Python', 'FastAPI', 'Gemini API', 'React', 'PostgreSQL'],
        buildSteps: [
          'Parse structured lab values and normal reference ranges safely.',
          'Generate clear plain-language questions to ask a physician (with strict safety disclaimers).',
          'Build an evaluation suite across 20 synthetic lab reports to verify zero hallucinated numbers.',
          'Deploy live demo and record a 90-second walkthrough for hackathon & internship apps.',
        ],
        openSourceHook: 'Open-source the anonymized synthetic lab benchmark dataset for student builders.',
        githubReadmeSummary:
          'Structured diagnostic report parser and patient question generator with deterministic range checks.',
        status: 'in_progress',
        completedSteps: [0],
      },
    ],
    applicationStatuses: {
      'opp-build-bharat-ai': 'applied',
      'opp-applied-ml-intern': 'saved',
    },
    weeklyPlan: {
      headline: 'Ship FastAPI backend & hackathon MVP before Dec 15, then lock Kinetix Intern app',
      nextBestAction: {
        title: 'Finish FastAPI endpoint & evaluation suite for Build for Bharat',
        reason: 'Submission closes Dec 15 and directly proves your production readiness for the Dec 22 Kinetix Health internship.',
        estimatedMinutes: 60,
        targetTab: 'projects',
      },
      weeklyTasks: [
        { dayLabel: 'Mon · 60m', task: 'Implement typed FastAPI POST route with schema validation', category: 'Build', duration: '60 min', done: true },
        { dayLabel: 'Tue · 45m', task: 'Run 15 evaluation cases on your lab report parser', category: 'Learn', duration: '45 min', done: false },
        { dayLabel: 'Thu · 60m', task: 'Record 90-second demo video & polish GitHub README', category: 'Showcase', duration: '60 min', done: false },
        { dayLabel: 'Sat · 45m', task: 'Upgrade resume bullets using AI Identity Coach for Kinetix Health', category: 'Identity', duration: '45 min', done: false },
        { dayLabel: 'Sun · 30m', task: 'Run 1 Mock Technical Interview question on SQL & API tradeoffs', category: 'Interview', duration: '30 min', done: false },
      ],
      opportunityAdvice:
        'Prioritize finishing your Build for Bharat submission (Dec 15) so you can cite a deployed live project on your Kinetix Health Summer Intern application (Dec 22).',
    },
    agentMessages: [
      {
        id: 'pm-chat-1',
        role: 'assistant',
        content:
          "Hi Priya! You're in a great spot as a 2nd-year CSE student—your Python and SQL base is already ahead of most sophomores. Right now, your highest-leverage move is turning your Medical Triage Explainer into a deployed FastAPI + React demo for the Dec 15 Build for Bharat Hackathon, then linking it directly when applying to Kinetix Health Systems by Dec 22. Want to review your resume bullets or plan this week's build sprint?",
        timestamp: 'Just now',
      },
    ],
  },
  {
    id: 'rohan-grad',
    name: 'Rohan Verma',
    stage: 'Undergraduate (Year 3–4)',
    location: 'Hyderabad, India',
    weeklyHours: 15,
    targetCareer: 'Full-Stack Product Engineer',
    streamOrMajor: 'B.Tech Information Technology (Final Year)',
    interests: ['TypeScript', 'SaaS Architecture', 'Developer Tools', 'Performance'],
    subjects: ['Operating Systems', 'Computer Networks', 'Software Engineering'],
    workStyle: 'Ownership-driven product engineering and system design',
    confusionStatement:
      'I have 2 college projects in React and Node, but my applications rarely convert to interviews—and when they do, I struggle to explain engineering tradeoffs clearly.',
    currentSkills: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
    githubHandle: 'rohan-dev-os',
    linkedinHeadline: 'Final Year IT · Full-Stack TypeScript & Node.js Engineer',
    bioDraft:
      'Final year student passionate about web development and looking for full-time software engineering roles.',
    experienceBulletsDraft:
      'Created an e-commerce website using React and Node.js with login.\nBuilt a chat app using Socket.io for college project.',
    discovery: null,
    roadmapSummary:
      'Sharpen SQL/PostgreSQL depth, upgrade one flagship project with measurable reliability, and run structured mock interviews for full-time offers.',
    phases: [
      {
        id: 'rp-1',
        phaseTitle: 'Phase 1: Production Depth & SQL',
        timeframe: 'Weeks 1–2',
        focus: 'Upgrade relational database modeling, auth boundaries, and error handling.',
        milestones: [
          {
            id: 'rm-1',
            title: 'Migrate Flagship Project Auth & Data Layer to PostgreSQL',
            description: 'Demonstrate relational schemas, transactions, and clean indexing.',
            category: 'project',
            completed: true,
          },
          {
            id: 'rm-2',
            title: 'Rewrite Resume Bullets with Concrete Technical Scope',
            description: 'Replace vague "created website" lines with architecture and testing clarity.',
            category: 'skill',
            completed: false,
          },
        ],
      },
      {
        id: 'rp-2',
        phaseTitle: 'Phase 2: Interview & Application Pipeline',
        timeframe: 'Weeks 3–6',
        focus: 'Daily mock interview articulation + targeted high-fit applications.',
        milestones: [
          {
            id: 'rm-3',
            title: 'Complete 5 Architecture & Behavioral Mock Interviews',
            description: 'Practice explaining latency, caching, and schema tradeoffs concisely.',
            category: 'skill',
            completed: false,
          },
          {
            id: 'rm-4',
            title: 'Submit Tailored Application to MetricFlow Cloud',
            description: 'Include live deployed project URL and concise engineering write-up.',
            category: 'opportunity',
            completed: false,
          },
        ],
      },
    ],
    skills: [
      {
        id: 'rs-ts',
        name: 'TypeScript & React Architecture',
        priority: 'core',
        whyNeeded: 'Primary stack for modern product engineering teams.',
        dailyMicroTask: 'Refactor one component with strict types and accessible keyboard states.',
        resourceTitle: 'React & TypeScript Patterns',
        resourcePlatform: 'Total TypeScript / React Docs',
        mastered: true,
      },
      {
        id: 'rs-pg',
        name: 'PostgreSQL & Query Optimization',
        priority: 'core',
        whyNeeded: 'Closes the biggest gap in MERN-only student resumes.',
        dailyMicroTask: 'Inspect EXPLAIN ANALYZE on one join query.',
        resourceTitle: 'Use The Index, Luke',
        resourcePlatform: 'SQL Performance Guide',
        mastered: false,
      },
      {
        id: 'rs-sys',
        name: 'Pragmatic System Design Tradeoffs',
        priority: 'core',
        whyNeeded: 'Essential for explaining *why* you chose a pattern in interviews.',
        dailyMicroTask: 'Write a 5-sentence architecture note for one feature you built.',
        resourceTitle: 'System Design Primer',
        resourcePlatform: 'GitHub Open Source',
        mastered: false,
      },
    ],
    alternativePaths: [
      {
        title: 'Frontend Infrastructure & Design Systems',
        overlapReason: 'Ideal if you love UI performance, accessibility, and developer tooling.',
      },
    ],
    projects: [
      {
        id: 'rp-proj-1',
        title: 'Multi-Tenant Issue & SLA Tracker',
        level: 'Capstone',
        problemStatement:
          'Demonstrates real backend engineering beyond CRUD: role checks, PostgreSQL indexing, and webhook retries.',
        techStack: ['TypeScript', 'React', 'Express', 'PostgreSQL'],
        buildSteps: [
          'Design normalized workspaces, tickets, and audit_events tables.',
          'Implement cursor pagination and server-side validation.',
          'Add integration tests for core API endpoints.',
          'Document architecture decisions in README.',
        ],
        openSourceHook: 'Publish the reusable cursor-pagination + Express validation starter.',
        githubReadmeSummary: 'Production-styled issue tracker showcasing relational modeling and API reliability.',
        status: 'in_progress',
        completedSteps: [0, 1, 2],
      },
    ],
    applicationStatuses: {
      'opp-fullstack-grad-role': 'interview',
      'opp-sih-student-track': 'saved',
    },
    weeklyPlan: {
      headline: 'Convert your MetricFlow Cloud interview into a full-time offer',
      nextBestAction: {
        title: 'Practice 2 Mock Interview rounds on PostgreSQL & React tradeoffs',
        reason: 'You are already in the interview stage for MetricFlow Cloud (New Grad)—articulating tradeoffs clearly is your biggest lever.',
        estimatedMinutes: 35,
        targetTab: 'identity',
      },
      weeklyTasks: [
        { dayLabel: 'Mon · 45m', task: 'Run AI Resume Bullets upgrade on your 2 existing projects', category: 'Identity', duration: '45 min', done: false },
        { dayLabel: 'Tue · 40m', task: 'Practice Mock Interview: Explain cursor vs offset pagination', category: 'Interview', duration: '40 min', done: false },
        { dayLabel: 'Thu · 60m', task: 'Add architecture decision record (ADR) to Multi-Tenant Tracker README', category: 'Showcase', duration: '60 min', done: false },
      ],
      opportunityAdvice:
        'You have an active Interview stage with MetricFlow Cloud (Dec 30 deadline). Focus 70% of this week on Identity & Mock Interview prep.',
    },
    agentMessages: [
      {
        id: 'rm-chat-1',
        role: 'assistant',
        content:
          "Hey Rohan! You're already past the hardest part—you have real code and an active interview with MetricFlow Cloud. Let's sharpen how you present your technical decisions: head to Identity & Mock Interview to upgrade your generic bullets and rehearse explaining PostgreSQL/API tradeoffs.",
        timestamp: 'Just now',
      },
    ],
  },
];
