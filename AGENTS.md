# Santa's List development instructions

- Keep the approved app unchanged while collecting ideas in docs/BACKLOG.md. When the user says “Commit”, implement the approved batch, run the regression suite, review the diff, and commit and push to the private repository. Keep version history and rollback points. Ask only when a consequential decision or missing access requires it.
- Preserve the bespoke appearance, themes, animations, functionality, Android compatibility, standalone HTML export and existing storage and backup formats. Treat the archived original and v11.7 tag as immutable.
- Inspect only relevant source, reuse app code, and search GitHub and package registries before implementing standard functionality. Prefer targeted edits and scripts for repetitive work. Assess licenses, advisories, maintenance, compatibility, transfer size and overlap before adding a dependency. Pin and bundle any approved dependency locally with its license.
- Use synthetic fixtures and isolated browser profiles. Keep gift lists, budgets, backups, credentials and other private user data out of Git. Stage explicit files and review the staged diff before pushing.
- Run the checks documented in README.md before committing app changes. Report failures and unverified behavior concisely.
- Keep the app local-first. Preserve a path to a future Android APK and optional Supabase sync. Cloud sync, paid services and deployments require explicit approval.
