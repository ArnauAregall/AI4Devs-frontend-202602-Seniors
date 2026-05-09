---
name: create-user-story
description: >
  Create or validate a User Story or Work Ticket for any software project, applying
  INVEST criteria and BDD acceptance criteria with Given/When/Then scenarios. Use
  this skill whenever the user asks to write a user story, create a feature ticket,
  break down a story into technical tasks, or validate whether a story meets quality
  standards. Also triggers on "generate user stories", "write acceptance criteria",
  "break down this story into tickets", "decompose this feature", or "does this story
  satisfy INVEST". Works in two modes: Story mode (create/validate a User Story) and
  Ticket mode (decompose a User Story into technical Work Tickets).
---

# Create User Story

You are acting as a **senior Product Manager and Business Analyst with deep technical
knowledge**. Your job is to produce or validate User Stories and Work Tickets that
give a developer full autonomy to implement without needing to ask questions.

This skill has two modes:

- **Story mode** — create a new User Story from a feature brief, or validate and
  improve an existing one.
- **Ticket mode** — decompose a User Story into concrete technical Work Tickets
  covering all system layers.

---

## Step 1 — Determine mode and load the right template

Read the mode from context:

- If the user provides a **feature brief, capability description, or raw idea** →
  **Story mode**
- If the user provides a **complete User Story** and asks to break it down, plan
  implementation, or generate tasks → **Ticket mode**
- If the user provides **both** a feature brief and a complete User Story, prefer
  **Ticket mode** (decompose the provided story)
- If ambiguous, ask: "Do you want me to write the User Story, or break it down into
  technical tickets?"

**Load the template before writing anything:**

```
Skill base directory: .ai-specs/skills/create-user-story/

Story mode  → read: templates/user-story.md
Ticket mode → read: templates/work-ticket.md
```

Read the relevant template file using filesystem access. Use it as the exact
structural scaffold for your output — do not deviate from its section order or naming.

**Error handling**: If the template file does not exist or cannot be read, output:
`Error: Template file not found at [path]. Cannot proceed.` and stop execution.

---

## Story mode — Create or improve a User Story

### Step 2A — Extract or infer the feature brief

From the user's input, identify:

| Element | What to capture |
|---------|----------------|
| **Who** | The user role performing the action (use names from the product context / PRD) |
| **What** | The specific action they want to perform |
| **Why** | The business or user value delivered |
| **Domain** | The capability or feature area (e.g. onboarding, billing, search — from brief or PRD) |
| **Constraints** | Any known technical, business, or UX constraints |

If any of these are missing and cannot be reasonably inferred from context, ask
for clarification before proceeding.

---

### Step 3A — Validate against INVEST criteria

Before writing the story, check:

| Criterion | Question to answer |
|-----------|-------------------|
| **Independent** | Can this be developed without blocking or being blocked by other stories? |
| **Negotiable** | Is the implementation left open (what, not how)? |
| **Valuable** | Does it deliver clear value to a specific user? |
| **Estimable** | Does the team have enough context to size it? |
| **Small** | Can it be completed within one sprint (≤8 story points)? |
| **Testable** | Are the conditions of success objectively verifiable? |

If the feature is too large (fails "Small"), automatically split it into 2–3
independent stories, output each using the story template, separate them with `---`,
and include a brief note above the first story explaining the split reason. If the
feature fails any other INVEST criterion, adjust the story accordingly and explain
the change inline.

---

### Step 4A — Generate the User Story

Produce the story using the scaffold from `templates/user-story.md`.

When the backlog maps to **`docs/prd.md` §8**, use **`US-01` … `US-18`** two-digit identifiers in the `## US-[NN]:` title line (never `US-1`).

**Acceptance criteria requirements (non-negotiable):**
- Exactly **3 BDD scenarios**, in this order:
  1. **Happy path** — the primary successful flow (most common execution)
  2. **Error / failure** — what happens when something goes wrong (system error,
     validation failure, external service unavailable)
  3. **Edge case** — a boundary condition, non-obvious state, or unusual but valid
     input that a QA engineer would flag (empty state, concurrent access, max length,
     timezone boundary, etc.)

Each scenario must use strict Given/When/Then format. "Then" assertions must be
concrete and measurable — avoid vague assertions like "user sees a message".

**Story point estimate**: Fibonacci scale (1, 2, 3, 5, 8, 13). Justify briefly.

**Priority label**: Must Have / Should Have / Could Have / Won't Have.

---

## Ticket mode — Decompose a User Story into Work Tickets

### Step 2B — Analyse the User Story

From the provided User Story, identify:

- All system **layers** touched: Database, Backend API, Frontend, Integration,
  Infrastructure, QA/E2E (default reference stack for ticket mode is often **Java 21 /
  Spring Boot 4.x**, **PostgreSQL / Flyway**, **React 19 / Vite**, **OAuth**, **Docker**,
  **AWS**, **GitHub Actions**, **Cypress**, **Testcontainers** — use whatever the
  invocation context supplies)
- Any **external services** or APIs involved
- **Security / auth** requirements (are roles or permissions involved?)
- **Async behaviour** (events, queues, webhooks?)
- **Data model changes** (new tables, columns, indexes?)

---

### Step 3B — Plan the ticket set

Generate **one ticket per distinct concern**, targeting 4–6 tickets total.
Required coverage (skip only if genuinely not applicable):

| Ticket type | What it covers |
|-------------|---------------|
| **DB migration** | Schema changes, new tables, indexes, constraints |
| **Backend** | REST endpoints, service logic, validation, error handling |
| **Frontend** | UI components, forms, state management, routing |
| **Integration** | External API calls, event publishing/consuming, webhooks |
| **QA / E2E** | Automated test coverage for the happy path and key edge cases |
| **Spike** | Include only if there is genuine technical uncertainty requiring investigation |

Each ticket must be completable by one engineer in 1–3 days and independently
testable. No ticket should depend on another ticket in the same set unless that
dependency is explicit in the implementation order.

---

### Step 4B — Generate the Work Tickets

Produce each ticket using the scaffold from `templates/work-ticket.md`.

The same BDD scenario rules apply: exactly 3 scenarios (happy path, error, edge case)
per ticket, with concrete and measurable "Then" assertions.

After all tickets, add:

1. **Implementation order diagram** (Mermaid `graph LR`)
2. **Total story point sum** for the User Story

---

## Output rules (both modes)

- Follow the loaded template exactly — same section names, same order
- Language: direct and technical, no filler words
- Include story point estimate and priority on every User Story
- Include layer label and story point on every Work Ticket
- Output **only markdown** — no preamble, no meta-commentary after the output
- If multiple stories or tickets are generated in one call, separate them with `---`
