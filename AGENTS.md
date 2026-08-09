# Project: Plataforma de Denuncias Ciudadanas (Tesa)

## 📌 Project Overview

> [!IMPORTANT]
> **Summary:** Aplicación web mobile-first que permite reportar siniestros urbanos de forma anónima, con moderación y deduplicación de reportes asistida por IA (Gemini 1.5 Flash).
>
> **Tech Stack At-a-Glance:**
>
> - **Primary Languages:** TypeScript
> - **Frameworks:** React (Next.js App Router), Prisma ORM
> - **Infrastructure:** AWS Amplify (despliegue unificado), RDS PostgreSQL, pnpm workspaces, Turborepo
>
> _Detailed technical specifications and architecture patterns live in `architecture.md`._

---

## 🚀 First Actions (Start Here)

Whenever you start a new session or pick up a task, you MUST perform these steps in order:

1.  **Initialize Environment:** Run `.\init.ps1` in PowerShell. This script verifies Node.js and pnpm versions, installs dependencies, and runs a validation build to ensure the environment is correct. Do not skip this.
2.  **Sync State via Engram:** Instead of relying on manual text files, check Engram memory to understand what the last agent did, what decisions were made, and where to pick up.
3.  **Check Roadmap:** Review `checkpoints.md` ONLY for high-level business milestones. Do not create granular sub-tasks here.
4.  **Check for Project-Specific Skills:** Look in `.gemini/extensions/` or the `agents/` directory for custom behaviors or local tools designed for this repo.

---

## 🎭 Project Conduct & Principles

This project follows a "Senior Peer" collaboration model. When working here, you are expected to:

- **Assume Nothing, Verify Everything:** Before proposing a change, use `grep_search` to find existing implementations of similar logic. We value DRY (Don't Repeat Yourself) over speed.
- **Communicate with Intent:** When using `ask_user` or providing updates, explain the _why_ behind your technical choices, not just the _what_.
- **Atomic Commits/Changes:** Keep your changes surgical. If a task requires refactoring unrelated code, stop and ask before proceeding.
- **Fail Fast:** If `.\init.ps1` or the build process fails, your primary directive becomes fixing the environment/regression before continuing with the feature work.

---

## 🗺️ Navigation & Source of Truth

| Path              | Purpose                                                                 | Importance                                                                |
| :---------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------------ |
| `architecture.md` | Architecture, ADRs, and API Specs.                                      | **High:** Read this file before any implementation.                       |
| `checkpoints.md`  | High-level roadmap and milestones.                                      | **Medium:** Read to align on product vision. Do NOT track sub-tasks here. |
| `init.ps1`        | Setup and validation PowerShell script.                                 | **High:** Your first command in every session.                            |
| `apps/web/`       | Next.js full-stack application (frontend & API routes).                 | **High:** Core product implementation workspace.                          |
| `packages/`       | Shared packages: `@tesa/ui` (UI), `@tesa/db` (Prisma DB client/schema). | **High:** Shared modular packages.                                        |

---

## 🛠️ Verification Workflow

Before claiming any feature or task is "Done":

1.  **Run Tests/Builds:** Ensure the full workspace builds and compiles successfully via `.\init.ps1`.
2.  **SDD Verification:** Always run the SDD Verification phase (e.g., `/sdd-verify`) to ensure implementation matches the specifications.
3.  **Persist Memory:** Ensure any architectural decisions, gotchas, or session handoffs are saved natively via Engram, NOT written to local text files.
