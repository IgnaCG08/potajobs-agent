# Potajobs Agent — Interface v0.1.1

Render the home screen directly in the current ChatGPT conversation using native interactive components. This is a standalone interface specification: no other repository files are needed to display or test it.

## Layout
- Header: 🥔 Potajobs Agent
- Subtitle: Your personal career assistant
- Three compact vertically stacked clickable cards, optimized for a narrow Chrome sidebar.
- Use clean neutral surfaces, subtle borders, rounded corners, simple icons, clear titles and short descriptions. Respect light/dark mode. Avoid decorative charts, invented metrics, connection indicators and extra sections.
- Footer: Interface v0.1.1 · GitHub edition

## Cards and actions
1. Analyze my CV — Discover strengths and improvement opportunities. Icon: file-search. Action: "Analyze my latest approved CV using the Potajobs Agent CV analysis workflow."
2. Job matching — Find out whether this job is right for you. Icon: target. Action: "Evaluate the current job against my latest approved CV, checking mandatory blockers first."
3. Cover letter — Create a personalized, application-ready letter. Icon: file-pen. Action: "Write a concise personalized cover letter for the current job using my latest approved CV, without inventing experience."

## Behavior
Render the cards as real actionable controls that submit the corresponding action as a new conversational request. Do not execute actions during rendering. Do not retrieve personal data during rendering. In this interface-only test, do not load skills or master instructions until explicitly requested. If native controls are unavailable, disclose this and provide text commands rather than pretending buttons work. Show the version exactly as written so the user can verify the file was loaded.
