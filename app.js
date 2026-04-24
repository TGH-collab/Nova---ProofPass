const databaseKey = "proofpassUsers";
const activeUserKey = "proofpassActiveUser";

const domains = {
  "Computer Science": {
    keywords: ["javascript", "python", "java", "react", "node", "api", "software", "developer", "database", "frontend", "backend", "git", "cloud", "testing", "algorithm"],
    skills: ["Programming", "Problem Solving", "Testing", "Deployment"],
    roles: ["Junior Software Engineer", "Frontend Developer", "Backend Developer"],
    task: "Build a technical implementation plan with architecture, data model, validation, testing, and deployment notes."
  },
  Finance: {
    keywords: ["finance", "financial", "accounting", "investment", "excel", "valuation", "budget", "forecast", "risk", "banking", "portfolio", "audit", "revenue"],
    skills: ["Financial Modeling", "Excel Analysis", "Risk Thinking", "Business Writing"],
    roles: ["Financial Analyst", "FP&A Associate", "Risk Analyst"],
    task: "Create a finance decision memo with assumptions, variance analysis, risk, recommendation, and business impact."
  },
  Marketing: {
    keywords: ["marketing", "seo", "campaign", "content", "brand", "social", "hubspot", "analytics", "email", "copywriting", "crm", "growth", "conversion"],
    skills: ["Campaign Strategy", "Content", "Analytics", "Growth Experiments"],
    roles: ["Marketing Coordinator", "Growth Associate", "Content Strategist"],
    task: "Create a campaign launch plan with audience, channels, message, metrics, budget logic, and one experiment."
  },
  "Data Science": {
    keywords: ["data", "sql", "tableau", "power bi", "machine learning", "analytics", "dashboard", "statistics", "python", "pandas", "model", "visualization"],
    skills: ["SQL", "Visualization", "Statistics", "Storytelling"],
    roles: ["Data Analyst", "BI Analyst", "Junior Data Scientist"],
    task: "Write an analytics brief with business question, data sources, metrics, dashboard plan, risks, and recommendations."
  },
  Design: {
    keywords: ["design", "figma", "ux", "ui", "prototype", "wireframe", "research", "visual", "accessibility", "journey"],
    skills: ["UX Thinking", "Visual Design", "Prototyping", "Research"],
    roles: ["Product Designer", "UX Designer", "UI Designer"],
    task: "Design a workflow proposal with user problem, screens, states, trust signals, and accessibility notes."
  },
  Healthcare: {
    keywords: ["healthcare", "clinical", "patient", "nursing", "medical", "hospital", "care", "ehr", "public health", "pharmacy", "compliance"],
    skills: ["Care Coordination", "Documentation", "Compliance", "Process Improvement"],
    roles: ["Healthcare Operations Associate", "Clinical Coordinator", "Patient Success Specialist"],
    task: "Write a workflow improvement plan with patient needs, compliance, process steps, and outcome measures."
  },
  Education: {
    keywords: ["teacher", "education", "curriculum", "student", "learning", "lesson", "classroom", "training", "instructional", "tutor", "assessment"],
    skills: ["Instruction", "Curriculum", "Assessment", "Learner Support"],
    roles: ["Instructional Designer", "Learning Coordinator", "Education Program Associate"],
    task: "Design a learning assessment with goals, rubric, feedback, evidence of mastery, and learner support plan."
  },
  Legal: {
    keywords: ["legal", "law", "contract", "compliance", "paralegal", "regulation", "policy", "case", "privacy", "terms", "risk"],
    skills: ["Legal Research", "Compliance", "Writing", "Risk Review"],
    roles: ["Compliance Analyst", "Legal Operations Associate", "Paralegal"],
    task: "Write a legal risk review with issue summary, unclear terms, compliance risks, and recommended edits."
  },
  Operations: {
    keywords: ["operations", "project", "process", "workflow", "supply chain", "logistics", "vendor", "jira", "scrum", "coordination", "inventory", "delivery"],
    skills: ["Process Improvement", "Coordination", "Planning", "Reporting"],
    roles: ["Operations Associate", "Project Coordinator", "Program Operations Analyst"],
    task: "Create an operations action plan with bottlenecks, owners, timeline, metrics, and communication rhythm."
  },
  Sales: {
    keywords: ["sales", "business development", "account executive", "customer success", "pipeline", "crm", "lead", "quota", "negotiation", "prospecting", "retention"],
    skills: ["Prospecting", "CRM Discipline", "Customer Communication", "Pipeline Thinking"],
    roles: ["Sales Development Representative", "Customer Success Associate", "Business Development Associate"],
    task: "Create a sales or customer success playbook with ICP, discovery questions, outreach, objections, and metrics."
  }
};

const $ = (id) => document.getElementById(id);

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(databaseKey) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(databaseKey, JSON.stringify(users));
}

function getActiveUser() {
  const id = localStorage.getItem(activeUserKey);
  return loadUsers().find((user) => user.id === id) || loadUsers()[0] || null;
}

function saveActiveUser(record) {
  const users = loadUsers();
  const index = users.findIndex((user) => user.id === record.id || user.email === record.email);
  const saved = { ...record, id: record.id || `user-${Date.now()}`, updatedAt: new Date().toISOString() };
  if (index >= 0) users[index] = { ...users[index], ...saved };
  else users.unshift(saved);
  saveUsers(users.slice(0, 20));
  localStorage.setItem(activeUserKey, saved.id);
  return saved;
}

function resetProofPassData() {
  localStorage.removeItem(activeUserKey);
  localStorage.removeItem(databaseKey);
}

function words(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9+\s-]/g, " ").split(/\s+/).filter(Boolean);
}

function extractKeywords(text, limit = 12) {
  const stop = new Set(["the", "and", "for", "with", "that", "this", "from", "your", "you", "are", "will", "our", "role", "job", "work", "team", "user", "users", "need", "needs", "using", "about", "into", "have", "has", "can", "must", "should", "experience", "skills"]);
  const counts = new Map();
  words(text).filter((word) => word.length > 3 && !stop.has(word)).forEach((word) => counts.set(word, (counts.get(word) || 0) + 1));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([word]) => word);
}

function scoreDomains(resumeText, jobText) {
  const context = `${resumeText} ${jobText}`.toLowerCase();
  return Object.entries(domains)
    .map(([name, config]) => {
      const matches = config.keywords.filter((keyword) => context.includes(keyword));
      const score = matches.reduce((total, keyword) => total + (keyword.includes(" ") ? 3 : 1), 0);
      return { name, score, matches };
    })
    .sort((a, b) => b.score - a.score);
}

function analyzeRecord(record) {
  const jobText = `${record.targetJob || ""} ${record.targetIndustry || ""} ${record.jobScope || ""}`;
  const ranked = scoreDomains(record.resumeText, jobText);
  const best = ranked[0];
  const second = ranked[1];
  const domain = best.score ? best.name : "Marketing";
  const config = domains[domain];
  const resumeKeywords = extractKeywords(record.resumeText, 10);
  const jobKeywords = extractKeywords(jobText, 10);
  const overlap = jobKeywords.filter((keyword) => record.resumeText.toLowerCase().includes(keyword));
  const confidence = Math.min(96, Math.max(52, 52 + best.score * 6 - (second?.score || 0) * 2));
  const fitScore = Math.min(98, Math.max(48, 50 + overlap.length * 7 + best.matches.length * 4 + (record.jobScope ? 8 : 0)));
  const targetJob = record.targetJob || config.roles[0];
  const taskFocus = jobKeywords.slice(0, 5).join(", ") || config.skills.join(", ");

  return {
    ...record,
    domain,
    confidence,
    fitScore,
    matchedEvidence: best.matches,
    resumeKeywords,
    jobKeywords,
    overlap,
    missing: jobKeywords.filter((keyword) => !record.resumeText.toLowerCase().includes(keyword)).slice(0, 6),
    recommendedRoles: [targetJob, ...config.roles.filter((role) => role !== targetJob)].slice(0, 3),
    taskTitle: `${targetJob} Proof Challenge`,
    taskBrief: `${config.task} Tailor the answer to ${record.targetIndustry || "the company"} and specifically address: ${record.jobScope || "the role responsibilities"}.`,
    taskFocus,
    taskCriteria: [
      `Answers the ${targetJob} job scope directly`,
      `Uses resume evidence from the candidate's ${domain} background`,
      `Mentions job keywords: ${taskFocus}`,
      "Includes metrics, outcomes, or success measures",
      "Explains risks, tradeoffs, and next steps"
    ]
  };
}

function evaluateAnswer(user, answer) {
  const lower = answer.toLowerCase();
  const jobHits = (user.jobKeywords || []).filter((keyword) => lower.includes(keyword)).length;
  const domainHits = domains[user.domain].keywords.filter((keyword) => lower.includes(keyword)).length;
  const evidenceHits = ["metric", "kpi", "result", "increase", "reduce", "measure", "data", "timeline", "risk", "tradeoff", "because", "impact"].filter((keyword) => lower.includes(keyword)).length;
  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const score = Math.min(98, Math.max(45, Math.round(45 + Math.min(wordCount, 150) * 0.12 + jobHits * 6 + domainHits * 3 + evidenceHits * 3)));
  return {
    score,
    strengths: [
      jobHits > 1 ? "Connects the proof to the target job scope." : "Shows an initial attempt at the job task.",
      domainHits > 1 ? `Uses ${user.domain} vocabulary that recruiters can recognize.` : "The response has a clear starting structure.",
      evidenceHits > 1 ? "Includes measurable evidence or reasoning." : "Can be improved with more measurable proof."
    ],
    weaknesses: [
      jobHits < 2 ? "Needs more keywords and responsibilities from the job scope." : "Could prioritize the most important job requirement more clearly.",
      evidenceHits < 2 ? "Needs metrics, outcomes, KPIs, or examples of impact." : "Could explain tradeoffs and next steps in more detail.",
      wordCount < 80 ? "The proof is short. Add more detail for recruiter confidence." : "Tighten the answer into a recruiter-friendly format."
    ]
  };
}

async function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

async function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

async function extractPdfText(file) {
  if (!window.pdfjsLib) throw new Error("PDF parser unavailable");
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(await readFileAsArrayBuffer(file)) }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str).join(" "));
  }
  return pages.join("\n\n").trim();
}

async function extractDocxText(file) {
  if (!window.mammoth) throw new Error("DOCX parser unavailable");
  const result = await window.mammoth.extractRawText({ arrayBuffer: await readFileAsArrayBuffer(file) });
  return String(result.value || "").trim();
}

function setList(id, items) {
  const el = $(id);
  if (el) el.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
}

function renderBars(id, labels, base = 76) {
  const el = $(id);
  if (!el) return;
  el.innerHTML = labels.map((label, index) => {
    const value = Math.min(96, base + index * 4);
    return `<div class="skill-row"><div class="skill-label"><span>${label}</span><span>${value}%</span></div><div class="skill-track"><b class="skill-meter" style="width:${value}%"></b></div></div>`;
  }).join("");
}

function renderSavedUsers() {
  const el = $("savedUsers");
  if (!el) return;
  const users = loadUsers();
  el.innerHTML = users.length ? users.map((user) => `<div class="saved-user-row"><div><strong>${user.name}</strong><span>${user.email} - ${user.domain || "Pending"} - ${user.targetJob || "No target job"}</span></div><strong>${user.score || user.fitScore || "New"}</strong></div>`).join("") : `<p class="helper-text">No saved users yet.</p>`;
}

function initUploadPage() {
  if (!$("analyzeBtn")) return;
  const fileInput = $("resumeFile");
  const status = $("fileStatus");
  const resumeText = $("resumeText");
  const activeUser = getActiveUser();

  if (activeUser) {
    $("candidateName").value = activeUser.name || "";
    $("candidateEmail").value = activeUser.email || "";
    $("targetJob").value = activeUser.targetJob || "";
    $("targetIndustry").value = activeUser.targetIndustry || "";
    $("jobScope").value = activeUser.jobScope || "";
    $("resumeText").value = activeUser.resumeText || "";
  }

  async function handleFile(file) {
    if (!file) return;
    status.textContent = "Reading resume content...";
    try {
      const name = file.name.toLowerCase();
      let text = "";
      if (name.endsWith(".txt")) text = await readFileAsText(file);
      else if (name.endsWith(".pdf")) text = await extractPdfText(file);
      else if (name.endsWith(".docx")) text = await extractDocxText(file);
      else throw new Error("Unsupported file");
      if (!text.trim()) throw new Error("No readable text");
      resumeText.value = text;
      status.textContent = "Resume text extracted. Add the job scope and analyze.";
    } catch {
      status.textContent = "Could not extract this file. Paste the resume text below instead.";
    }
  }

  fileInput?.addEventListener("change", (event) => handleFile(event.target.files[0]));
  $("dropZone")?.addEventListener("drop", (event) => {
    event.preventDefault();
    handleFile(event.dataTransfer.files[0]);
  });
  ["dragenter", "dragover", "dragleave"].forEach((eventName) => $("dropZone")?.addEventListener(eventName, (event) => event.preventDefault()));

  $("analyzeBtn").addEventListener("click", () => {
    const record = {
      name: $("candidateName").value.trim() || "Unnamed Candidate",
      email: $("candidateEmail").value.trim() || "no-email@example.com",
      resumeText: resumeText.value.trim(),
      targetJob: $("targetJob").value.trim(),
      targetIndustry: $("targetIndustry").value.trim(),
      jobScope: $("jobScope").value.trim()
    };
    if (!record.resumeText || !record.targetJob || !record.jobScope) {
      status.textContent = "Please add resume text, target job, and job scope before analysis.";
      return;
    }
    const analyzed = saveActiveUser(analyzeRecord(record));
    status.textContent = `Matched ${analyzed.domain} with ${analyzed.confidence}% confidence. Opening your task.`;
    window.location.href = "tasks.html";
  });
}

function initAnalysisPage() {
  if (!$("analysisDomain")) return;
  const user = getActiveUser();
  if (!user) return;
  $("analysisDomain").textContent = user.domain;
  $("analysisSummary").textContent = `${user.name} is applying for ${user.targetJob}. ProofPass matched the resume and job scope to ${user.domain} with ${user.confidence}% confidence.`;
  $("analysisSource").textContent = "Resume + job scope analyzed";
  $("jobFitText").textContent = `${user.fitScore}/100 job fit. Matched terms: ${(user.overlap || []).join(", ") || "not enough overlap yet"}.`;
  $("taskFocusText").textContent = user.taskFocus;
  $("textPreview").textContent = user.resumeText.slice(0, 900);
  setList("missingSkills", user.missing || []);
  setList("recommendedRoles", user.recommendedRoles || []);
  setList("matchEvidence", user.matchedEvidence || []);
  renderSavedUsers();
}

function initTaskPage() {
  if (!$("taskCard")) return;
  const user = getActiveUser();
  if (!user) return;
  $("taskIntro").textContent = `Generated for ${user.targetJob} from resume and job scope analysis.`;
  $("taskCard").innerHTML = `<p class="eyebrow">${user.domain} Task</p><h3>${user.taskTitle}</h3><p>${user.taskBrief}</p><div class="task-meta">${[user.domain, "Job-Specific", ...(user.jobKeywords || []).slice(0, 2)].map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>`;
  setList("taskCriteria", user.taskCriteria || []);
  $("submitTaskBtn").addEventListener("click", () => {
    const answer = $("taskAnswer").value.trim();
    if (!answer) return;
    const result = evaluateAnswer(user, answer);
    saveActiveUser({ ...user, answer, score: result.score, strengths: result.strengths, weaknesses: result.weaknesses });
    window.location.href = "evaluation.html";
  });
}

function initEvaluationPage() {
  if (!$("scoreValue")) return;
  const user = getActiveUser();
  if (!user) return;
  $("scoreValue").textContent = user.score || user.fitScore || 72;
  $("levelBadge").textContent = (user.score || 0) >= 88 ? "Advanced Level" : (user.score || 0) >= 74 ? "Intermediate Level" : "Developing Level";
  renderBars("skillBreakdown", domains[user.domain].skills, Math.max(58, (user.score || 76) - 12));
  setList("strengthsList", user.strengths || [`Strong ${user.domain} alignment`, "Resume and job scope were analyzed together"]);
  setList("weaknessesList", user.weaknesses || user.missing || []);
  $("suggestionsText").textContent = `To improve for ${user.targetJob}, add more job-scope keywords, measurable outcomes, and a short explanation of tradeoffs.`;
}

function initProfilePage() {
  if (!$("profileName")) return;
  const user = getActiveUser();
  if (!user) return;
  $("profileName").textContent = user.name;
  $("profileRole").textContent = user.targetJob || user.recommendedRoles?.[0] || user.domain;
  $("profileStatus").textContent = (user.score || 0) >= 88 ? "Advanced Level" : (user.score || 0) >= 74 ? "Intermediate Level" : "Developing Level";
  renderBars("profileSkills", domains[user.domain].skills, Math.max(58, (user.score || 76) - 10));
  $("completedTasks").innerHTML = `<div class="completed-row"><span>${user.taskTitle || "Generated Proof Task"}</span><strong>${user.score || "Pending"}/100</strong></div><div class="completed-row"><span>${user.targetJob} Job Fit</span><strong>${user.fitScore}/100</strong></div><div class="completed-row"><span>${user.domain} Background</span><strong>${user.confidence}%</strong></div>`;
  renderSavedUsers();
  $("copyProfileBtn")?.addEventListener("click", async () => {
    await navigator.clipboard?.writeText(`${location.href}`);
    $("copyProfileBtn").textContent = "Copied";
  });
  $("newCandidateBtn")?.addEventListener("click", () => {
    resetProofPassData();
    window.location.href = "upload.html";
  });
}

function initOpportunitiesPage() {
  if (!$("opportunityGrid")) return;
  const user = getActiveUser();
  const domain = user?.domain || "Marketing";
  const config = domains[domain];
  $("opportunityIntro").textContent = user ? `Matched roles for ${user.name} based on ${user.domain} proof score and ${user.targetJob} goal.` : "Analyze a resume first to personalize opportunities.";
  $("opportunityGrid").innerHTML = config.roles.map((role) => `<article class="opportunity-card"><p class="eyebrow">${domain}</p><h3>${role}</h3><p>Best fit for candidates who can show proof around ${config.skills.join(", ")}.</p><div class="opportunity-meta">${config.skills.slice(0, 3).map((skill) => `<span class="tag">${skill}</span>`).join("")}</div><a class="primary-btn apply-btn" href="mailto:recruiting@example.com?subject=ProofPass application for ${encodeURIComponent(role)}">Apply</a></article>`).join("");
}

initUploadPage();
initAnalysisPage();
initTaskPage();
initEvaluationPage();
initProfilePage();
initOpportunitiesPage();
