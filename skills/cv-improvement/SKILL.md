---
name: cv-improvement
description: Improve an approved CV and deliver editable Word and application-ready PDF documents.
---
# CV improvement v0.3
Exactly two user-facing stages. Do not separate document generation into a third stage or require an export button after improvement.

## 1. Analyze original and select design
Use the latest explicitly approved CV; if missing, load skills/cv-upload/SKILL.md from main. Read the actual document, not only a remembered summary. Reuse an existing analysis where applicable or perform concise analysis using cv-analysis. Inspect layout visually where supported: page size, page count, typography, colors, columns, spacing, headings and hierarchy. Identify factual issues and only ask essential questions. Default to general-purpose improvement unless user requests tailoring.

Present three functional selectable design cards with brief descriptions and illustrative previews where supported:
- Preserve my original design (recommended default): retain original template, typography, colors, columns and visual identity as closely as possible while improving content. If source is DOCX, prefer editing a copy; if PDF, reconstruct editable layout and disclose approximation.
- ATS-optimized design: clean single-column layout, conventional headings, readable typography, selectable text and logical reading order. Do not guarantee ATS compatibility.
- Professional redesign — Potajobs Editor's Choice: use the existing Editorial Warm Dual Column preset and rendering engine in `cv-renderer/`, not a newly invented visual layout. Retain substantial career history.

Selecting a card initiates stage 2 directly with the chosen design and original approved CV context. In environments without interactive controls, ask for a choice by number. If user already chose a design, proceed without asking again. Do not generate all three unless explicitly requested.

## 2. Improve and deliver documents
Rewrite content and generate actual downloadable files in this same workflow, not merely a long draft or a promise to export later. Improve headline, summary, achievement bullets, relevance, skills hierarchy, chronology, clarity and readability. Preserve employers, dates, qualifications and relevant earlier experience. Never invent metrics, language proficiency or expertise. Keep original language unless requested otherwise. Omit unverified additions and clearly identify material facts to verify. Target the original page count where practical, without sacrificing readability or dropping relevant experience; disclose deviations.

For Professional redesign, first read cv-renderer/README.md and src/features/cv/model.ts (under cv-renderer), then map verified CV content into CvData & CvExtras. Use the actual EDITOR_CHOICE configuration and extracted React renderer if a suitable execution environment is available. Load dependencies and render at A4, wait for layout measurement, verify page count, sidebar overflow, actual PDF pages and visual quality before delivering. If execution is unavailable, state that explicitly; provide a local CV JSON file for the renderer if possible and offer a clearly labeled approximation using the exact preset tokens. Never claim the original renderer was used when it was not. Do not send personal data to GitHub. DOCX requires an independent editable implementation; use the same design tokens and compare rendered pages. This extraction is experimental and not build-tested.

Deliver both an editable DOCX and a PDF with the selected design by default, using available native document generation tools. The DOCX must contain editable text and layout, not rasterized pages. Prefer rendering the PDF from the DOCX so designs agree. Verify files exist, open correctly, and inspect rendered pages for clipping, overflow, awkward breaks, readability and consistency when tools permit. Provide real download links only after generation. If one format or visual inspection is unavailable, state exactly what could not be completed, deliver whatever actual files are possible, and provide copy-ready content only as fallback. Never invent file links or claim exact design reproduction without verification.

Response: short summary of changes, actual document links, important unresolved facts and design deviations, then functional Review/approve revised CV and Home actions. Do not paste the entire CV into the conversation unless requested or file generation is unavailable. Preserve the original and do not adopt the revised version as active without explicit approval. Never store personal CV data in GitHub.

Acceptance: selecting each design triggers actual document creation; both files downloadable where supported; original unchanged; PDF input produces editable DOCX reconstruction; no fake links; factual gaps not silently filled; unsupported generation disclosed; no extra export step.
