# Potajobs Agent — Interface v0.1.5

Render the home screen directly in ChatGPT Chat mode with native interactive controls, not Markdown links or static text. Standalone interface; no other files needed during rendering.

Header: 🥔 Potajobs Agent
Subtitle: Your personal career assistant

## My CV
- Add / replace CV — Attach and approve your CV. Icon: upload. Action: "Use the session-loaded skills/cv-upload/SKILL.md (fetch from IgnaCG08/potajobs-agent main only if missing or invalidated) and start the CV upload workflow."
- Analyze my CV — Discover strengths and improvement opportunities. Icon: file-search. Action: "Use the session-loaded skills/cv-analysis/SKILL.md (fetch from IgnaCG08/potajobs-agent main only if missing or invalidated) and analyze my latest approved CV."
- Improve my CV — Create a stronger revised CV. Icon: file-pen. Action: "Use the session-loaded skills/cv-improvement/SKILL.md (fetch from IgnaCG08/potajobs-agent main only if missing or invalidated) and create an improved draft of my latest approved CV."

## Job applications
- Job matching — Find out whether this job is right for you. Icon: target. Action: "Use the session-loaded skills/job-matching/SKILL.md (fetch from IgnaCG08/potajobs-agent main only if missing or invalidated) and evaluate the current job against my latest approved CV."
- Cover letter — Create a personalized, application-ready letter. Icon: mail. Action: "Use the session-loaded skills/cover-letter/SKILL.md (fetch from IgnaCG08/potajobs-agent main only if missing or invalidated) and write a concise personalized cover letter for the current job using my latest approved CV."

Use compact vertically stacked clickable cards, subtle borders, rounded corners and light/dark compatibility. Each action must initiate the specified conversational request. No workflows or personal data retrieval during rendering. If no approved CV is available during any CV-dependent workflow, ask the user to attach and approve one using the upload workflow. Do not claim to open the native upload dialog or persist files automatically. If interactive controls are unsupported, disclose the limitation and show concise text commands.

## Fast navigation
For Home or Return home, immediately render this already-loaded interface from conversation context without tools, CV retrieval, analysis or commentary. Only fetch home.md if it is missing. Keep Home actions on workflow results. This is best-effort session reuse, not a persistent cache or model switch.

## Agent maintenance
- Update the agent — Refresh the interface from GitHub. Icon: refresh-cw. Render as a compact secondary button above the footer. Action: "Access IgnaCG08/potajobs-agent on main. Read interfaces/home.md and render the latest interactive home interface."
Always fetch the latest file from main when this action is selected; do not reuse cached instructions. Preserve personal CV context and do not execute other skills. Mark previously loaded skill and template instructions stale; refresh each on next use. Do not fetch all skills now.

Footer: Interface v0.1.5 · GitHub edition
