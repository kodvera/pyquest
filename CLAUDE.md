# PyQuest: Obsidian second brain

Obsidian is the central knowledge base for PyQuest. Vault: `F:\PyQuest-Obsidian` (start at `00 Index.md`).

## Vault layout
- `00 Index.md`: map of content, links to everything below.
- `Architecture/`: how the app is built (Electron, Pyodide runner, modules, data storage).
- `Decisions/`: ADRs, `ADR-NNN Title.md` (context, decision, consequences, date). Never rewrite old ADRs; supersede them with a new one.
- `Features/`: one note per completed feature and how it is implemented.
- `Bugs/`: bug, root cause, verified fix, date.
- `Design/`: design system decisions.
- `Knowledge/`: Electron, Node.js, Python, Pyodide, C++ notes.
- `Roadmap.md`: plan and current status.
- `Dev Log/`: one note per working session, `YYYY-MM-DD Topic.md`.

## Rules
- Before a major feature or change, search the vault for related notes and read them; check they are still true against the code.
- Record only verified facts; mark anything unverified as such. No duplicate notes: update the existing one.
- Link related notes with `[[wikilinks]]`. Keep notes short, structured, searchable. Notes are written in Turkish.
- Never store API keys, passwords, tokens or private credentials. Never overwrite or delete an important note without the user's approval; preserve historical decisions.
- Keep temporary debugging logs out of the project documentation.

## At the end of every substantial task or session
Write `Dev Log/YYYY-MM-DD Topic.md` (and link it from `00 Index.md`) with: what was done, changed modules and files, tests run and their actual results, unresolved issues, and the commit hashes. Update `Roadmap.md`, `Architecture/`, `Features/`, `Bugs/`, `Decisions/` when they changed.
