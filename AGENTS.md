# English Coach Flashcard Web App — Workspace Guide

This repository contains an OpenQuiz-style English Flashcard, Grammar (12 Tenses), & Study Methods web app integrated with Antigravity via MCP.

## Architecture
- `server/` — Node.js + Express REST API (`PORT=4000`), connected to local SQL Server (`EnglishFlashcardDB`) via `mssql/msnodesqlv8` (Windows Shared Memory auth by default, switchable to `tedious` via `.env`).
- `client/` — React + Vite OpenQuiz-style flashcard, grammar, speaking & courses web app (`PORT=5173`).
- `mcp-server/` — Stdio MCP server exposing 19 tools (`english-coach-mcp`) backed by the same SQL Server query layer (`server/src/db/queries.js`).
- `teaching-log/` — Persistent Markdown memory (`LEARNING_MEMORY.md`, `CURRICULUM_TOPICS.md`) tracking past sessions, weak points, and daily-life communication topics.
- `deploy/iis/` — Local IIS full-stack publish & bootstrap scripts (`publish-iis.ps1`, `ensure-api.ps1`, `setup-iis-admin.ps1`, `RUN-ONCE-AS-ADMIN.cmd`) deploying FE (`client/` -> `deploy/iis-www/`, IIS `:8080`) and BE (`server/` -> `deploy/iis-api/`, Node worker `:4001` + IIS proxy `:8081`).
- `workflows/deploy-iis/` — Standard 5-phase FE+BE deploy workflow (`run-workflow.mjs`, `workflow.json`, `deploy_iis.py`, `workflow.md`).
- `db/init.sql` — Reference T-SQL schema.

## Coding Guardrails
- Never use `console.log` inside `server/src/config.js`, `server/src/db/*`, or `mcp-server/src/*` because `mcp-server` communicates over stdio.
- Always use `NVARCHAR` / `sql.NVarChar` for Vietnamese strings.
- Always resolve `.env` relative to `import.meta.url`, never `process.cwd()`.

## Auto-Publish to Local IIS
- After completing `/start` OR any new feature, UI improvement, or backend API edit in this repo, automatically run `npm run workflow:deploy-iis -- --reason="<short-slug>"` (deploys both FE and BE cleanly without disturbing dev `:4000`/`:5173`) and verify `deploy/last-workflow-run.json`.
