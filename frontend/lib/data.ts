export type Role = "super_admin" | "recruiter" | "hiring_manager" | "candidate";

export type EvidenceStatus = "match" | "partial" | "missing" | "review";

export type EvidenceRow = {
  requirement: string;
  candidateEvidence: string;
  status: EvidenceStatus;
  confidence: "high" | "medium" | "low";
};

export type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  status: "open" | "draft" | "closed";
  applicants: number;
  matchAverage: number;
  requiredSkills: string[];
  mustHaveSkills: string[];
  niceToHaveSkills: string[];
  bonusSkills: string[];
  dealBreakers: string[];
};

export type Candidate = {
  id: string;
  name: string;
  role: string;
  location: string;
  score: number;
  match: number;
  status: string;
  skills: string[];
  source: string;
  recommendation: "Strong Fit" | "Moderate Fit" | "Weak Fit";
  confidence: "high" | "medium" | "low";
  nextAction: string;
  riskFlags: string[];
  evidence: EvidenceRow[];
  notes: string[];
};

export const jobs: Job[] = [
  {
    id: "job-1",
    title: "Senior Full Stack Engineer",
    department: "Product Engineering",
    location: "Remote US",
    status: "open",
    applicants: 142,
    matchAverage: 78,
    requiredSkills: ["React", "Python", "PostgreSQL", "AWS"],
    mustHaveSkills: ["React", "Python", "PostgreSQL"],
    niceToHaveSkills: ["AWS", "Docker"],
    bonusSkills: ["FastAPI", "Design systems"],
    dealBreakers: ["No production experience"]
  },
  {
    id: "job-2",
    title: "Machine Learning Engineer",
    department: "AI Platform",
    location: "Bengaluru",
    status: "open",
    applicants: 96,
    matchAverage: 74,
    requiredSkills: ["Python", "NLP", "LangChain", "MLOps"],
    mustHaveSkills: ["Python", "NLP"],
    niceToHaveSkills: ["LangChain", "MLOps"],
    bonusSkills: ["Vector databases", "Evaluation pipelines"],
    dealBreakers: ["No Python"]
  },
  {
    id: "job-3",
    title: "Recruiting Operations Manager",
    department: "People",
    location: "New York",
    status: "draft",
    applicants: 31,
    matchAverage: 69,
    requiredSkills: ["Analytics", "ATS", "Process Design"],
    mustHaveSkills: ["ATS", "Analytics"],
    niceToHaveSkills: ["Process Design"],
    bonusSkills: ["Enablement"],
    dealBreakers: []
  },
  {
    id: "job-4",
    title: "Data Analyst",
    department: "Revenue",
    location: "Austin",
    status: "closed",
    applicants: 188,
    matchAverage: 81,
    requiredSkills: ["SQL", "Excel", "Tableau"],
    mustHaveSkills: ["SQL", "Excel"],
    niceToHaveSkills: ["Tableau", "dbt"],
    bonusSkills: ["Forecasting"],
    dealBreakers: []
  }
];

export const candidates: Candidate[] = [
  {
    id: "cand-1",
    name: "Maya Iyer",
    role: "ML Engineer",
    location: "Bengaluru",
    score: 94,
    match: 91,
    status: "Interview",
    skills: ["Python", "NLP", "MLOps"],
    source: "LinkedIn",
    recommendation: "Strong Fit",
    confidence: "high",
    nextAction: "Shortlist for technical panel and verify production MLOps depth.",
    riskFlags: ["LangChain not explicit"],
    evidence: [
      { requirement: "Must-have: Python", candidateEvidence: "Built NLP pipelines and model evaluation scripts", status: "match", confidence: "high" },
      { requirement: "Must-have: NLP", candidateEvidence: "Resume lists transformer classification and retrieval work", status: "match", confidence: "high" },
      { requirement: "Nice-to-have: LangChain", candidateEvidence: "RAG project is present, framework is not named", status: "partial", confidence: "medium" }
    ],
    notes: ["Ask for latency and evaluation details from the RAG project."]
  },
  {
    id: "cand-2",
    name: "Jordan Kim",
    role: "Full Stack Engineer",
    location: "Seattle",
    score: 88,
    match: 86,
    status: "Screened",
    skills: ["React", "FastAPI", "PostgreSQL"],
    source: "Referral",
    recommendation: "Strong Fit",
    confidence: "high",
    nextAction: "Advance to hiring-manager review.",
    riskFlags: ["AWS is not clearly evidenced"],
    evidence: [
      { requirement: "Must-have: React", candidateEvidence: "Led React migration for recruiter dashboard", status: "match", confidence: "high" },
      { requirement: "Must-have: PostgreSQL", candidateEvidence: "Designed reporting schema and indexes", status: "match", confidence: "high" },
      { requirement: "Nice-to-have: AWS", candidateEvidence: "Cloud deployment mentioned without provider", status: "partial", confidence: "low" }
    ],
    notes: ["Referral from platform team; verify cloud deployment ownership."]
  },
  {
    id: "cand-3",
    name: "Ava Martinez",
    role: "Data Analyst",
    location: "Austin",
    score: 82,
    match: 79,
    status: "Applied",
    skills: ["SQL", "dbt", "Tableau"],
    source: "Workable",
    recommendation: "Moderate Fit",
    confidence: "medium",
    nextAction: "Recruiter review before interview scheduling.",
    riskFlags: ["Excel is not explicit"],
    evidence: [
      { requirement: "Must-have: SQL", candidateEvidence: "Dashboard and cohort-analysis projects mention SQL", status: "match", confidence: "high" },
      { requirement: "Must-have: Excel", candidateEvidence: "No spreadsheet evidence found", status: "missing", confidence: "high" },
      { requirement: "Nice-to-have: Tableau", candidateEvidence: "Listed in skills and project stack", status: "match", confidence: "medium" }
    ],
    notes: []
  },
  {
    id: "cand-4",
    name: "Noah Singh",
    role: "Recruiting Ops",
    location: "New York",
    score: 77,
    match: 72,
    status: "Needs Review",
    skills: ["ATS", "Analytics", "Enablement"],
    source: "Greenhouse",
    recommendation: "Moderate Fit",
    confidence: "medium",
    nextAction: "Review manually for process-design depth.",
    riskFlags: ["Process design evidence is thin"],
    evidence: [
      { requirement: "Must-have: ATS", candidateEvidence: "Greenhouse workflow administration listed", status: "match", confidence: "high" },
      { requirement: "Must-have: Analytics", candidateEvidence: "Built funnel dashboards", status: "match", confidence: "medium" },
      { requirement: "Nice-to-have: Process Design", candidateEvidence: "Enablement mentioned, process ownership unclear", status: "partial", confidence: "medium" }
    ],
    notes: ["Good ops profile; ask about change management."]
  }
];

export const metrics = [
  { label: "Total Jobs", value: "47", delta: "+12%" },
  { label: "Candidates", value: "1,284", delta: "+18%" },
  { label: "Interviews", value: "86", delta: "+9%" },
  { label: "Hired", value: "24", delta: "+4" },
  { label: "Rejected", value: "318", delta: "-6%" },
  { label: "AI Screened", value: "943", delta: "+31%" }
];

export const funnelData = [
  { name: "Applied", value: 1284 },
  { name: "Screened", value: 943 },
  { name: "Interview", value: 216 },
  { name: "Offer", value: 42 },
  { name: "Hired", value: 24 }
];

export const applicationsByJob = [
  { name: "Full Stack", applications: 142 },
  { name: "ML Eng", applications: 96 },
  { name: "Data", applications: 188 },
  { name: "Ops", applications: 31 },
  { name: "Design", applications: 64 }
];

export const monthlyHiring = [
  { month: "Jan", hired: 4, rejected: 38 },
  { month: "Feb", hired: 6, rejected: 41 },
  { month: "Mar", hired: 8, rejected: 52 },
  { month: "Apr", hired: 7, rejected: 47 },
  { month: "May", hired: 11, rejected: 64 },
  { month: "Jun", hired: 13, rejected: 76 }
];

export const notifications = [
  { title: "Interview reminder", body: "Maya Iyer has a technical panel at 3:30 PM.", time: "12 min" },
  { title: "AI review complete", body: "27 resumes were ranked for Machine Learning Engineer.", time: "44 min" },
  { title: "Offer approval", body: "Hiring manager feedback is ready for Jordan Kim.", time: "2 hr" }
];
