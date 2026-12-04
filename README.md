# Potajobs Agent v0.1.5

A portable instruction-based career assistant for ChatGPT, independent of job portals and the Potajobs backend. Not an installable native plugin.

## Launch
In ChatGPT Chat mode with GitHub access, ask: "Access IgnaCG08/potajobs-agent on main. Read interfaces/home.md and render the interactive home interface." Skills load on first selection and reuse conversation context when available. Home reuses the loaded interface; Update the agent refreshes it and invalidates skills. If repository access fails, upload the instructions or paste their contents.
Use Add / replace CV to attach and approve a CV. Improve my CV produces a separate revised draft for review. Keep personal data outside GitHub.

## Update
Ask ChatGPT to reload interfaces/home.md from main. Do not assume automatic synchronization.

## Status
User-reported GitHub retrieval and interactive rendering worked in Chat mode; Work mode did not render buttons in the reported test. Three fixed CV designs and five palettes share the extracted renderer; execution and document output require testing. No automatic model switching. No application database, guaranteed persistent CV storage, background monitoring or automatic submission.
