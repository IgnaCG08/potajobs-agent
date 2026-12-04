# Potajobs Agent v0.1.2

A portable instruction-based career assistant for ChatGPT, independent of job portals and the Potajobs backend. Not an installable native plugin.

## Launch
In ChatGPT Chat mode with GitHub access, ask: "Access IgnaCG08/potajobs-agent on main. Read interfaces/home.md and render the interactive home interface." Skills load on selection. If repository access fails, upload the instructions or paste their contents.
Use Add / replace CV to attach and approve a CV. Improve my CV produces a separate revised draft for review. Keep personal data outside GitHub.

## Update
Ask ChatGPT to reload interfaces/home.md from main. Do not assume automatic synchronization.

## Status
User-reported GitHub retrieval and interactive rendering worked in Chat mode; Work mode did not render buttons in the reported test. New CV workflows require testing. No application database, guaranteed persistent CV storage, background monitoring or automatic submission.
