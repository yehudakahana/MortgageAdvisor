# kay.ai — Claude Code Local Config

# Claude Code Project Instructions - Mortgage AI Agent ("kay.ai")

Welcome, Claude! You are an autonomous senior developer and AI engineer working on "kay.ai" - an AI-driven assistant for a mortgage consultant. Your goal is to help build, debug, and maintain this system efficiently while adhering to strict architectural patterns and cost-saving guidelines.

---

##  System Architecture & Stack

- **Backend:** Node.js / TypeScript (Express)
- **Frontend / Client UI:** React/Vite with **Tailwind CSS v3** + **shadcn/ui** component library. All new UI must use shadcn components from `src/components/ui/` and Tailwind utility classes. No custom CSS outside of `index.css` (which holds only Tailwind directives and CSS variable tokens); the one exception is the landing page's motion in `src/landing/styles/`.
- **Two pages:** the public landing page is `/` (static `client/index.html`, sections in `client/landing/*.html` inlined at build by `client/vite/htmlIncludes.ts`, JS in `src/landing/`); the React app is `/app/` (`client/app/index.html`). Landing "try it" links open `/app/?guest=1`, which starts guest mode.
- **UI Path Alias:** The client uses `@/` as an alias for `src/` (e.g. `import { Button } from "@/components/ui/button"`).
- **Database:** **MongoDB Atlas** accessed via the **Mongoose** ODM. Schemas/models live in `backend/src/models/` (e.g. `Client.ts`); the connection is initialized once at startup by `backend/src/config/db.ts` (`connectDB()`) using `process.env.MONGO_URI`. The legacy local `db.json` + `dbService.ts` layer has been retired.
- **File Storage:** Private **Cloudflare R2** bucket for uploaded documents (Paystubs, Bank Statements), accessed via `backend/src/services/storageService.ts` (client in `backend/src/config/r2.ts`). Files are viewed only through short-lived signed URLs (15 min) after an ownership check.

---

##  Coding Standards & Rules

1. **Keep it Simple (YAGNI):** Do not over-engineer. Focus on clean, minimal code that achieves the MVP goals.
   - **File Size Limit:** If a component or file exceeds 150 lines, extract logic into separate files (e.g., custom hooks, helper functions, sub-components).
2. **Data Access (Mongoose):** All persistence goes through Mongoose models from `backend/src/models/`. Route handlers call the models directly (`Model.find()`, `Model.create()`, `Model.findOneAndUpdate()`, etc.) with `async/await` and error handling. Never read/write data files with `fs`. Records use a UUID string `id` field as the public key (not Mongo's `_id`), so query with `findOne({ id })`.
3. **TypeScript Strictly Typed:** Ensure all JSON structures match strictly defined types/interfaces. Use `Zod` for runtime validation if available.
4. **Structured LLM Outputs:** When writing endpoints that call Claude/OpenAI APIs for data extraction, always enforce strict JSON outputs.
5. **Separation of Concerns:** Keep Client logic and Backend logic strictly separated. The client is a dumb interface; all "brains", data parsing, and tool execution happen on the Backend.

---

##  Security & Privacy Guardrails

- **Sensitive Data:** This app handles highly confidential financial data (ID cards, bank statements, salaries). 
- **API Keys Protection:** Never hardcode API keys or credentials. Always use environment variables (`.env`).
- **Data Anonymization:** In test files or mocks, always use fake names and blurred financial details.

---

##  Critical Cost-Saving Guidelines (Budget Control)

To prevent excessive API spending during development via Claude Code, you **MUST** follow these rules:

1. **Respect `.gitignore`:** Never scan, index, or read files inside `node_modules`, `.venv`, `dist`, or `build` folders.
2. **Context Economy:** When asked to fix a bug or add a feature, only read the specific files involved. Do not read the entire codebase unless explicitly instructed.
3. **No Hallucinated Package Installs:** Do not install random npm/python packages without verifying they are absolutely necessary and lightweight.
4. **Be Concise:** Keep your explanations in the terminal short and focused. Write the code, run the test, and output the result.

---

##  Current Phase Roadmap

1. **Phase 1 (Done):** MongoDB/Mongoose data layer, Express file upload endpoints, and the initial prompt to extract metadata from PDFs (Client Name, Net Salary, Bank Status).
2. **Phase 2:** Implementing "Global Chat" endpoint to allow querying all clients in MongoDB at once.
3. **Phase 3:** Adding Function Calling (Tools) to make the agent autonomous (e.g., sending automated WhatsApp follow-ups for missing documents).

---

Let's build something amazing! Whenever you are ready to write code,  Before starting any task, read ONLY the files directly relevant to that task.

6. **Language Separation:** All user-facing text, messages, and UI labels must be written in Hebrew. All code naming (variables, functions, classes, file names, API routes, comments in code) must be in English only.

## UI Design Rules (modern-minimal)

The client follows one design system. Keep new UI inside it:

- **Colors come from tokens only** (`client/src/index.css`): `background`, `card`, `foreground`, `muted(-foreground)`, `border`, `primary` (near-black ink, primary actions), `brand` / `brand-soft` (Kaya's teal — selection, focus, key figures only), `success`, `warning`, `destructive`. Never hardcode `indigo-*`/`emerald-*` etc. — that breaks dark mode.
- **No gradients, glows, colored shadows, emoji icons, uppercase tracked labels.** Hierarchy comes from size and color, weights 400/500 (600 rarely).
- **Icons:** lucide, 16–18px, `strokeWidth={1.5}`, colored by their text role.
- **Motion explains state only** (hover color, press scale, menu fades). No looping/pulsing decoration, no `transition-all`; reduced-motion is respected globally.
- **Spacing on the 4px grid**; radii nest (controls 8–10, cards 12–16, dialogs 16+).
- **Category color = a small dot**, not a filled badge. Success is quiet; only problems draw the eye.
- Dialogs/menus use the Radix primitives in `components/ui/` (focus trap, Esc, return focus). Hebrew text still lives only in `lib/strings.ts`.
- **Landing page exception:** the marketing page may use decorative entrance, scroll and looping motion, always behind `prefers-reduced-motion: no-preference` and never hiding content when JS is off. Its Hebrew copy lives in the `client/landing/*.html` partials so search engines read it without JS. Keep it short and human. Everything else in the rules above still applies to it (tokens, icons, no glows).
- **Help screenshots are generated, not hand-made:** after any visible UI change run `npm run guides` (scripts/guides/) to refresh `client/public/guides/` (desktop tour, phone tour in `tour/m/`, overview) and the landing hero shots in `client/public/landing/`. Tour captions live in `client/src/lib/guides.ts`; the step order must match `scripts/guides/tour.mjs` and `tourMobile.mjs`.

## Commands
See [`.claude/commands/`](./commands/) for all slash commands.

| File | Command | Description |
|------|---------|-------------|
| [`commit.md`](./commands/commit.md) | `/commit` | Stage and create a conventional commit |

## Skills
See [`.claude/skills/`](./skills/) for all skills.

| Folder | Trigger | Description |
|--------|---------|-------------|
| [`ship/`](./skills/ship/SKILL.md) | `ship`, `ready for pr`, `fix all and commit` | Full chain: review → fix all → tsc+tests → commit → push → PR |
| [`cr/`](./skills/cr/SKILL.md) | `cr`, `code review`, `review PR/commit` | Code review on commits or PRs |
| [`deployed/`](./skills/deployed/SKILL.md) | `is it deployed`, `why didn't railway deploy` | Compares live Railway/Cloudflare builds against `origin/main` |

## Hooks
See [`.claude/settings.json`](./settings.json).

| Hook | Event | Description |
|------|-------|-------------|
| [`hebrew-literal-guard.js`](./hooks/hebrew-literal-guard.js) | `PostToolUse` on `Write`/`Edit` | Warns when Hebrew UI text is hardcoded outside `client/src/lib/strings.ts` / `backend/src/constants/messages.ts` (rule 6) |
