---
name: proofpass
description: Build or improve ProofPass, a proof-of-work career platform with resume analysis, domain-specific tasks, evaluation dashboards, profiles, and opportunities.
---

# ProofPass

Use this skill when the user asks to build, repair, or extend ProofPass.

## Product Positioning

ProofPass replaces traditional resumes with real proof of work. It helps students and early-career users show verified skills, complete domain-relevant tasks, receive evaluation scores, and share a public profile with recruiters.

Core message:

- Today, getting a job is too often about what a resume says instead of what a person can do.
- Millions of students have real skills but no reliable way to prove them.
- ProofPass turns skills into opportunities through verified proof-of-work entries.

## Brand

- Primary blue: `#2563EB`
- Success green: `#22C55E`
- Dark text: `#111827`
- Background: `#F9FAFB`
- Accent blue: `#60A5FA`
- Font: Inter when available

Use a clean, trustworthy, technology-forward visual style. Avoid one-note blue-only screens by using green for progress, neutral dark text, white cards, and subtle light-gray page backgrounds.

## Required UX Flow

Build the product around this flow:

1. Landing
2. Upload Resume
3. AI Analysis
4. Task
5. Evaluation
6. Proof Profile
7. Opportunities

## Required Screens

### Landing

- Navbar: `h-16`, `px-8`, flex row with brand and navigation.
- Hero: centered, about `70vh`, headline, supporting copy, primary call to action.
- Features: three cards describing proof of work, verified evaluation, and opportunities.

### Resume Upload

- Upload card with dashed border, centered, max width around `xl`, generous padding.
- Support drag and drop plus manual upload.
- Include a paste-resume-text option for users when file extraction fails.
- Show an analysis card with summary, missing skills, recommended roles, and recommended task category.

### Task

- Show a task brief in a white card.
- Provide a large textarea for the user's response.
- Use a full-width blue submit button.

### Evaluation Dashboard

This is the most important conversion screen.

- Use a responsive two-column dashboard on desktop and one column on mobile.
- Include a large score card, skill breakdown bars, strengths, weaknesses, and suggestions.
- Suggestions should span the full width on desktop.
- Use green panels for strengths, red or warning-toned panels for weaknesses, and light blue panels for suggestions.

### Proof Profile

This is the core product screen.

- Include avatar, name, target role, and skill overview.
- Show skill bars by domain.
- Include a status card such as "Intermediate Level".
- List completed tasks with task names and scores.
- Prefer adding a copyable/shareable profile link when the user asks for recruiter sharing.

### Opportunities

- Show opportunity cards with role title, company or source, description, relevant skills, salary or level when available, and an Apply button.
- Opportunities should match the user's detected domain where possible.

## Resume Analysis Rules

Do not classify the user only from the uploaded filename.

Analyze resume content using the best available text source, in this order:

1. Extracted text from uploaded PDF, DOCX, or TXT.
2. Text pasted by the user.
3. Filename only as a weak fallback when no content is available.

If client-side extraction is needed:

- PDF: use a proper PDF text extraction library such as PDF.js.
- DOCX: use a proper DOCX parser such as Mammoth.
- TXT: read directly as text.

If the runtime cannot install or bundle those libraries, keep the upload flow working by showing a paste-text fallback and clearly basing analysis on pasted text.

Show an extracted text preview so users can verify what was analyzed.

## Domain Matching

Support professional backgrounds beyond computer science:

- Computer Science / Software Engineering
- Finance
- Marketing
- Data Science / Analytics
- Design / Product Design
- Healthcare
- Education
- Legal
- Operations / Project Management
- Sales / Customer Success

For each detected domain, provide:

- Resume summary
- Missing skills
- Recommended roles
- Recommended proof tasks
- Matching opportunities

When domain confidence is low, ask for pasted resume text or let the user choose a domain manually.

## Implementation Guidance

- Prefer existing app patterns, routes, components, auth, and data APIs in the target codebase.
- Seed task and opportunity data for each supported domain.
- Make task filtering respect a category or domain query parameter, so analysis can link users to relevant tasks.
- Keep mock AI deterministic unless a real model integration is explicitly requested.
- If adding real AI, preserve privacy expectations and avoid storing raw resume text unless the user intentionally saves it.

## Done Criteria

A ProofPass implementation should be considered complete only when:

- The full UX flow is navigable.
- Resume analysis uses actual extracted or pasted content, not just filenames.
- Marketing resumes recommend marketing tasks, finance resumes recommend finance tasks, and technical resumes recommend technical tasks.
- Evaluation and proof profile screens show meaningful, domain-specific proof outcomes.
