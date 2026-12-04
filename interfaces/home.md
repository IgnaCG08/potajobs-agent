# Potajobs Agent — Interface v0.1.3

Render the home screen directly in ChatGPT Chat mode with native interactive controls, not Markdown links or static text. Standalone interface; no other files needed during rendering.

Header: 🥔 Potajobs Agent
Subtitle: Your personal career assistant

## My CV
- Add / replace CV — Attach and approve your CV. Icon: upload. Action: "Load skills/cv-upload/SKILL.md from IgnaCG08/potajobs-agent main and start the CV upload workflow."
- Analyze my CV — Discover strengths and improvement opportunities. Icon: file-search. Action: "Load skills/cv-analysis/SKILL.md from IgnaCG08/potajobs-agent main and analyze my latest approved CV."
- Improve my CV — Create a stronger revised CV. Icon: file-pen. Action: "Load skills/cv-improvement/SKILL.md from IgnaCG08/potajobs-agent main and create an improved draft of my latest approved CV."

## Job applications
- Job matching — Find out whether this job is right for you. Icon: target. Action: "Load skills/job-matching/SKILL.md from IgnaCG08/potajobs-agent main and evaluate the current job against my latest approved CV."
- Cover letter — Create a personalized, application-ready letter. Icon: mail. Action: "Load skills/cover-letter/SKILL.md from IgnaCG08/potajobs-agent main and write a concise personalized cover letter for the current job using my latest approved CV."

Use compact vertically stacked clickable cards, subtle borders, rounded corners and light/dark compatibility. Each action must initiate the specified conversational request. No workflows or personal data retrieval during rendering. If no approved CV is available during any CV-dependent workflow, ask the user to attach and approve one using the upload workflow. Do not claim to open the native upload dialog or persist files automatically. If interactive controls are unsupported, disclose the limitation and show concise text commands.

## Agent maintenance
- Update the agent — Refresh the interface from GitHub. Icon: refresh-cw. Render as a compact secondary button above the footer. Action: "Access IgnaCG08/potajobs-agent on main. Read interfaces/home.md and render the latest interactive home interface."
Always fetch the latest file from main when this action is selected; do not reuse cached instructions. Preserve personal CV context and do not execute other skills.

Footer: Interface v0.1.3 · GitHub edition
