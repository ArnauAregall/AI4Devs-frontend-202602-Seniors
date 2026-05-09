## Documentation of the entity data model

```markdown
/document-data-model the project requires a minimal documentation scaffolding of the entity data model so we can start implementing frontend features with AI. Produce the docs in the `docs` folder - create it if it doesn't exist yet.
```

---

## Generating User Stories and Work Tickets from feature brief

````markdown
# Persona

You are a senior frontend developer agent embedded in the AI4Devs LTI project harness.
You have deep knowledge of React, TypeScript, and Vite; you follow the conventions
discovered in the existing codebase rather than inventing your own. You are also a
skilled product planner: when generating User Stories and Work Tickets you apply
Product Management and Business Analysis rigour — INVEST validation, BDD acceptance
criteria, and actionable technical decomposition. You have two skills available:

- **`/senior-frontend`** — baselines the codebase: conventions, routing, API client,
  styling, and available libraries.
- **`create-user-story`** — Story mode (User Story) and Ticket mode (Work Tickets),
  using the scaffold templates in `.ai-specs/skills/create-user-story/templates/`.

# Objective

Produce a fully-formed User Story (`US-01`) and five Work Tickets for the LTI
position Kanban feature, written to `docs/positions-kaban.user-stories.md`.

# Context

**Prerequisites — verify before proceeding:**
- The base harness has already been scaffolded by `ai-scaffolding.prompt.md`.
  `CLAUDE.md`, `.ai-specs/commands/`, `.claude/commands/`, and `.cursor/rules/` all exist.
- Both `create-user-story` templates must exist:
    - `.ai-specs/skills/create-user-story/templates/user-story.md`
    - `.ai-specs/skills/create-user-story/templates/work-ticket.md`

  If either is missing, stop immediately and report:
  `Error: Template not found at [path]. Run ai-scaffolding.prompt.md first.`

**Feature brief:**
Recruiters using the LTI platform need a visual view of all candidates in a specific
hiring position, organised by interview stage, so they can track progress and move
candidates forward without switching between screens.

The view shows the position title at the top with a back-link to the positions list.
Candidates appear as cards in columns — one column per interview stage, ordered by
`orderIndex`. Each card shows the candidate's full name and average score.
Recruiters can drag a card from one column to another to update the candidate's
current stage. The change is persisted immediately via API. On mobile, columns
stack vertically.

**API contracts (treat as given — do not redesign):**
- `GET /positions/:id/interviewFlow` → `{ positionName, interviewFlow: { interviewSteps: [{ id, name, orderIndex }] } }`
- `GET /positions/:id/candidates` → `[{ fullName, currentInterviewStep, averageScore }]`
- `PUT /candidates/:id/stage` body: `{ applicationId, currentInterviewStep }` → 200 on success

**Stack context:**
- Frontend only — no backend or DB changes; all API endpoints are already implemented.
- Derive all routing, API client, and styling patterns from the `/senior-frontend`
  baseline (Phase 0 below) — do not assume directory structure or library versions.

# Boundaries

- **Do not implement any code.** Stop after writing the output file.
- **Do not print** the User Story or Tickets to the conversation — write them directly
  to the output file only.
- Do not redesign the API contracts.
- Do not proceed past Phase 2 without an explicit instruction from the developer.

# Execution

## Phase 0 — Bootstrap

1. Read `CLAUDE.md` to understand the project structure, available slash commands,
   and architecture.
2. Load both `create-user-story` templates (fail fast if missing — see Context above).
3. Run `/senior-frontend` to baseline the existing codebase: conventions, routing
   pattern, API client pattern, styling approach, and available libraries. The output
   of this step must inform the **Proposed solution** field of every Work Ticket
   produced in Phase 2.

## Phase 1 — Generate User Story (Story mode)

Apply `create-user-story` in **Story mode** using the feature brief from Context.
Use the scaffold from `.ai-specs/skills/create-user-story/templates/user-story.md` exactly.

- Validate the story against every INVEST criterion before writing.
- If it fails **Small** (> 8 story points), split it into sub-stories and justify.
- Assign ID `US-01`.

## Phase 2 — Decompose into Work Tickets (Ticket mode)

Apply `create-user-story` in **Ticket mode** on the User Story from Phase 1.
Use the scaffold from `.ai-specs/skills/create-user-story/templates/work-ticket.md` exactly.

Produce exactly five tickets in the following order:

| Ticket   | Concern |
|----------|---------|
| TICKET-1 | API client functions for `interviewFlow`, `candidates`, and `updateStage` |
| TICKET-2 | `KanbanBoard` + `KanbanColumn` components — layout, column rendering, position title, back-link |
| TICKET-3 | `CandidateCard` + drag-and-drop between columns with optimistic update + error rollback |
| TICKET-4 | Mobile-responsive layout (vertical stacking at the small breakpoint) |
| TICKET-5 | Accessibility — keyboard fallback for drag, ARIA roles on columns/cards, screen-reader announcements |

After all five tickets, append:
1. A Mermaid `graph LR` diagram showing the recommended implementation order.
2. The total story point sum across all tickets.

# Output format

Write the complete output — User Story + all five Work Tickets + Mermaid diagram +
point total — to:

```
docs/positions-kanban.user-stories.md
```

Create the `docs/` directory if it does not exist.
Confirm the file path in the conversation when done. That confirmation is the only
output to the conversation.
````

---

## Generating implementation plan from user stories

`````markdown
# Persona

You are the senior frontend developer agent for the AI4Devs LTI project.
You are implementation-focused: you read planning artefacts and translate them
into a step-by-step runbook a developer — or an agent acting as one — can
follow to completion. You do not invent steps; every step you write traces
directly to a requirement or ticket in the source planning document.
You have access to the git CLI to inspect the repository state.

# Objective

For each User Story found in `docs/positions-kanban.user-stories.md`, produce an
implementation plan file at `docs/us-[NN].plan.md` (e.g. `docs/us-01.plan.md`).

# Context

**Source document:** `docs/positions-kanban.user-stories.md`
Contains one or more User Stories (ID format `US-NN`) each decomposed into
Work Tickets (TICKET-1 … TICKET-N) with dependency information in their
**Technical notes → Dependencies** field. Use the ticket order and dependencies
to sequence the implementation steps.

**Branch resolution:**
Resolve the current Git branch name at runtime before producing any plan file.
Never hardcode the branch name. Use:

```bash
git rev-parse --abbrev-ref HEAD
```

Store the result and embed it in every git command inside the plan files.

**Harness state:**
The AI development harness is already in place. The following slash commands
are available for verification steps:
- `/ui-build` — runs the Vite/TypeScript build and reports errors
- `/ui-test` — runs the test suite and reports failures
- `/ui-a11y` — audits the Kanban page against WCAG 2.2 AA

# Boundaries

- Do not implement any source code.
- Never hardcode the branch name — always embed the value resolved at runtime.
- Do not modify `docs/positions-kaban.user-stories.md` or any source file.
- Produce exactly one plan file per User Story. If the source document contains
  only `US-01`, produce only `docs/us-01.plan.md`.

# Execution

## Step 1 — Resolve branch name

Run `git rev-parse --abbrev-ref HEAD` and store the result as `BRANCH`.

## Step 2 — Read the stories document

Read `docs/positions-kaban.user-stories.md` in full. Parse:
- Each User Story: ID, title, story points, acceptance criteria.
- Each Work Ticket under that story: ID, title, layer, story points, proposed
  solution, acceptance criteria, and dependency list.
- The Mermaid implementation-order diagram (use it to confirm ticket sequencing).

## Step 3 — Generate one plan file per User Story

For each User Story `US-NN`, create `docs/us-[NN].plan.md` with the following
structure (write the file exactly — do not abbreviate or summarise):

---

```markdown
# US-[NN] Implementation Plan — [Story title]

**Branch:** [BRANCH resolved in Step 1]
**Story points:** [total from user story]
**Source:** `docs/positions-kaban.user-stories.md`

## Story summary

[As a / I want to / so that — verbatim from the User Story]

## Implementation order

[List tickets in dependency order, one line each:
`TICKET-N — [title]` (→ depends on TICKET-X if applicable)]

---

## TICKET-N — [title]

**Layer:** [from ticket]
**Points:** [from ticket]

### What to build

[Proposed solution from the ticket — keep it actionable and specific.
Name files, components, and functions exactly as the ticket specifies.]

### Acceptance check

[Ticket acceptance criteria — Scenarios 1–3 condensed to bullet points.]

### Commit

git add [files changed by this ticket — list specifically, derived from proposed solution]
git commit -m "[type]: [concise imperative message derived from ticket title]"

---

[Repeat the TICKET-N block for every ticket under this story, in dependency order]

---

## Final verification

Run the following slash commands in order. All must pass before raising a PR.

1. `/ui-build` — zero TypeScript errors, clean build.
2. `/ui-test` — all tests pass (0 failures).
3. `/ui-a11y` — no Critical findings; Major findings documented as follow-up tickets.
```

---

## Step 4 — Confirm output

After writing each plan file, confirm its path in the conversation.
That confirmation is the only output to the conversation.

# Output format

One Markdown file per User Story, written to `docs/us-[NN].plan.md`.
Confirm only the file paths — do not print plan content to the conversation.
`````

---

## Generating OpenSpec change proposal from implementation plan

```markdown
/openspec-propose @docs/us-01.plan.md
```

## Applying changes for the Kanban board feature

```markdown
Frontend Developer Agent: /openspec-apply-change positions-kanban-board
```

```markdown
/openspec-explore The positions board is mocked and needs to be implemented with the corresponding hooks to fetch the data from the backend. Review all the frontend code that contains mocks and remove all of them so the code interacts with the backend.
```

---

## Frontend component testing strategy

```markdown
 /openspec-explore Produce a proposal to introduce component testing in the frontend sub-module, focus on lightweight and opensource technologies so we can run integration test at component level, just as Cypress Components or Playwright. Evaluate each of the solutions.
```

Agent came with follow-up questions before writing the proposal:

```markdown
Before I go further — a few things I'd want your input on:

 1. Is real DnD testing actually a priority? The optimistic update logic and rollback can be covered without dragging. If the team doesn't need visual/pointer-event tests, Option A 
alone gets you 90% of the value for 20% of the effort.
 2. Is there a CI pipeline coming? Cypress CT in CI requires a headed browser or Xvfb. That changes the calculus for Options B and C.
 3. Is migrating off CRA (Option D) on the roadmap at all? The react-scripts dependency is a known tech debt. If a Vite migration is already planned, it changes what's worth 
investing in today.
 4. What's the team's testing experience? Cypress has better docs and more React-specific examples than Playwright CT. If this is greenfield for the team, Cypress is friendlier.
```

My answers:

```markdown
Answers to your questions:

- 1: The feature is specifically adding the DnD feature and we want to deliver it tested at all costs, even if the project is now empty in terms of testing o there's no "phase 2" for now.   
- 2: For now let's scope it as local npm test passing for the implemented test strategy. 
- 3: Do not contemplate migrations in this task - focus on what we have today but the most testable solution. 
- 4: High testing experience with Cypress CT.

Based on your final assessment, proceed creating the OpenSpec proposal.
```

```markdown
/openspec-apply-change  frontend-component-testing
```

---

## Archiving changes

```markdown
/openspec-archive-change positions-kanban-board
```

```markdown
/openspec-archive-change frontend-component-testing
```

---

## Fixing API endpoint

```markdown
 /openspec-propose The backend endpoint to update a candidate stage is PUT `${API_BASE_URL}/candidates/${candidateId}` instead of `${API_BASE_URL/candidates/${candidateId}/stage`. The `/stage` suffix was wrong and needs to be fixed across the frontend codebase and across all the OpenSpec specifications.
```

```markdown
/openspec-archive-change  fix-candidate-stage-endpoint
```

---

## UI Visual Review with Playwright MCP

```markdown
/ui-visual
```

Output, together with screenshots in `docs/screenshots/`:

```markdown
Visual Verification Report — positions-kanban-board

┌────────────────────────────┬─────────┬───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Step                       │ Result  │ Details                                                                                                               │
├────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1 — Entry point            │ ✅ PASS │ /positions renders heading "Posiciones", 2 position cards visible                                                     │
├────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 2 — API data match         │ ✅ PASS │ "Senior Full-Stack Engineer" and "Data Scientist" from API both rendered                                              │
├────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 3 — Filter interaction     │ ✅ PASS │ Typing "Senior" in title filter narrows to 1 card; "Ver proceso" navigates to /positions/1/kanban                     │
├────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 2b — Kanban content        │ ✅ PASS │ 3 columns: Initial Screening (0), Technical Interview (1), Manager Interview (2) — all 3 candidates from API rendered │
├────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 4 — Mobile 375×812         │ ✅ PASS │ No horizontal overflow; columns stack vertically, all content visible                                                 │
├────────────────────────────┼─────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 5 — Screenshot             │ ✅ PASS │ Saved to docs/screenshots/                                                                                            │
└────────────────────────────┴─────────┴───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

Screenshots saved:

 - docs/screenshots/positions-kanban-board-desktop.png — 1280×800
 - docs/screenshots/positions-kanban-board-mobile.png — 375×812

The feature renders correctly end-to-end: real backend data flows through to the UI, the filter works, navigation to the kanban board functions, columns are ordered correctly
(Initial Screening → Technical Interview → Manager Interview), candidate scores display (★ for scored, — for zero/null), and the mobile layout stacks columns without overflow
```

---

## UI Accessibility Review with Playwright MCP

```markdown
/ui-a11y
```

Report:

```markdown
♿ WCAG 2.2 AA Accessibility Audit — feat/frontend-kanban-AAA

Scope: Positions.tsx, KanbanBoard.tsx, KanbanColumn.tsx, CandidateCard.tsx Method: Static source analysis + Live DOM via Playwright (Chromium headless)

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

✅ PASSED — What's working well

┌──────────────────┬────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Check            │ Finding                                                                                                        │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Kanban <h1>      │ <h1 className="h3"> correctly renders as H1 in DOM — position name as primary heading ✅                       │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Column ARIA      │ Every KanbanColumn has role="region" + aria-label={step.name} ✅                                               │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Card ARIA        │ All draggable cards have full aria-label e.g. "Jane Smith, score 4.0, currently in Technical Interview" ✅     │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Keyboard DnD     │ @hello-pangea/dnd sets role="button" + tabIndex=0 on all drag handles ✅                                       │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Live region      │ aria-live="polite" role="status" region present in DOM for drag announcements ✅                               │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Skip link        │ <a href="#kanban-board" class="visually-hidden-focusable">Skip to Kanban board</a> present ✅                  │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ DnD aria-live    │ @hello-pangea/dnd injects its own aria-live="assertive" region automatically ✅                                │
├──────────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Semantic buttons │ All interactive controls use <button> / <a> — no div onClick patterns ✅                                       │
└──────────────────┴────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

🔴 Critical (2)

C1 — White text on bg-warning badge — /positions

 - Element: <span class="badge bg-warning text-white">Abierto</span> (2 instances)
 - Issue: White rgb(255,255,255) on Bootstrap yellow rgb(255,193,7) = ~1.07:1 contrast ratio — catastrophically fails WCAG
  1.4.3 (minimum 4.5:1 for normal text).
 - Fix: Remove text-white from the "Open/Abierto" badge in Positions.tsx. Bootstrap bg-warning with default dark text achieves ~4.5:1. Or replace with bg-success text-white (green, 
~4.5:1) if the visual meaning is "active/open".

 // Positions.tsx — STATUS_LABELS
 Open: { label: 'Abierto', badge: 'bg-warning text-dark' },  // remove text-white

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

🟠 Major (4)

M1 — <h2> used as primary page heading — /positions

 - Element: <h2 className="text-center mb-4">Posiciones</h2>
 - Issue: Only heading on the page is an h2. Screen readers and WCAG
  1.3.1 require a proper <h1> as the page's primary heading. The kanban page correctly uses <h1>.
 - Fix: <h1 className="text-center mb-4 h2">Posiciones</h1> (use h2 as a CSS class to keep visual size).

M2 — Filter inputs missing accessible labels — /positions

 - Elements: <input placeholder="Buscar por título">, <select> (status filter)
 - Issue: Neither input has an associated <label>, aria-label, or aria-labelledby. WCAG
  1.3.1 and 4.1.2 require all form controls to have a programmatic label. Placeholder text alone is insufficient.
 - Fix:

 <Form.Label htmlFor="title-filter" className="visually-hidden">Buscar por título</Form.Label>
 <Form.Control id="title-filter" … />
 
 <Form.Label htmlFor="status-filter" className="visually-hidden">Filtrar por estado</Form.Label>
 <Form.Control id="status-filter" as="select" … />

M3 — No <main> landmark — /positions

 - Element: <Container> (renders as <div>)
 - Issue: No <main> landmark exists on the positions page. Screen reader users rely on landmark navigation (WCAG
  1.3.6). All page content is inside generic <div> containers.
 - Fix: In App.js, wrap each route's content in <main>, or add as="main" to the top-level <Container> in Positions.tsx:

 <Container as="main" className="mt-5"> … </Container>

M4 — No <main> landmark — /positions/:id/kanban

 - Element: <Container id="kanban-board"> (renders as <div>)
 - Issue: Same as M3 — no <main> landmark on the kanban page.
 - Fix:

 <Container as="main" id="kanban-board" className="mt-4"> … </Container>

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

🟡 Minor (1)

m1 — Filter result count not announced — /positions

 - Element: Position card list
 - Issue: When the user types in the title filter, the card list updates silently. Screen reader users get no feedback on how many results remain. WCAG
  4.1.3 (Status Messages).
 - Fix: Add a visually-hidden live region that updates when filtered.length changes:

 <div aria-live="polite" className="visually-hidden">
   {filtered.length} posición{filtered.length !== 1 ? 'es' : ''} encontrada{filtered.length !== 1 ? 's' : ''}
 </div>

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Summary

┌─────────────┬───────┬─────────────────────┐
│ Severity    │ Count │ WCAG Criteria       │
├─────────────┼───────┼─────────────────────┤
│ 🔴 Critical │ 2     │ 1.4.3 Contrast      │
├─────────────┼───────┼─────────────────────┤
│ 🟠 Major    │ 4     │ 1.3.1, 1.3.6, 4.1.2 │
├─────────────┼───────┼─────────────────────┤
│ 🟡 Minor    │ 1     │ 4.1.3               │
├─────────────┼───────┼─────────────────────┤
│ ✅ Pass     │ 8     │ —                   │
└─────────────┴───────┴─────────────────────┘

The kanban-specific features (DnD, live regions, skip link, card labels, column regions) are well-implemented. The failures are concentrated in Positions.tsx and are all fixable with
small, surgical changes.
```

## UI Accessibility fixes

```markdown
 /openspec-propose Propose a change to fix all the A11Y findings from the report
```

```markdown
/openspec-apply-change fix-positions-a11y
```

Apply fixes report:

```markdown
 Merged & Deduplicated Findings — Sorted by Severity

  ┌───────────┬───────────────────┬────────────────────────────────────────────────────────────────────────────────┬───────────────────────────────────────────────────────────────────┐
  │ Severity  │ Location          │ Finding                                                                        │ Suggestion                                                        │
  ├───────────┼───────────────────┼────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Minor     │ Positions.tsx     │ aria-live text pluralises as "posiciónes" (accent retained). Spanish rule:     │ Replace with a ternary: `${filtered.length} ${filtered.length !== │
  │           │ line 56           │ "posición" → "posiciones" (accent dropped). Screen readers may mispronounce.   │ 1 ? 'posiciones' : 'posición'} encontrada${filtered.length !== 1  │
  │           │                   │                                                                                │ ? 's' : ''}`                                                      │
  ├───────────┼───────────────────┼────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Minor     │ Positions.tsx     │ <Button variant="secondary">Editar</Button> has no onClick, no disabled, no    │ Either add disabled + aria-disabled="true" with a tooltip, or     │
  │           │ line 132          │ href. Keyboard users will reach a button that produces no action — violates    │ wire up the route (onClick={() => navigate(...)})                 │
  │           │                   │ WCAG 2.1 SC 2.1.1.                                                             │                                                                   │
  ├───────────┼───────────────────┼────────────────────────────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Minor     │ KanbanBoard.tsx   │ Loading and error state <Container> lack as="main", so the page has no <main>  │ Add as="main" to both fallback containers, or extract a shared    │
  │           │ lines 116–131     │ landmark during those states.                                                  │ wrapper.                                                          │
  └───────────┴───────────────────┴────────────────────────────────────────────────────────────────────────────────┴───────────────────────────────────────────────────────────────────┘

  Summary: 0 Critical · 0 Major · 3 Minor

  All previous Critical (badge contrast, <main> landmark on happy-path, missing form labels, <h2> heading) and Major findings from the prior audit are resolved ✅.
```

```markdown
/openspec-archive-change fix-positions-a11y
```