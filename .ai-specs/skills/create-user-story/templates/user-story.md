## US-[NN]: [Short imperative title — ≤60 chars]

Use **`US-[NN]`** with a **two-digit** ID: `US-01` … `US-18` (never `US-1`).

**As a** [role],
**I want to** [action],
**so that** [benefit].

### Acceptance criteria

**Scenario 1 — Happy path:** [one-line description of the main successful flow]
- **Given** [normal precondition / expected system state]
- **When** [user performs the primary action]
- **Then** [expected successful result — concrete and measurable]

**Scenario 2 — Error / failure:** [one-line description of the failure condition]
- **Given** [precondition that sets up the failure]
- **When** [action that triggers the error]
- **Then** [expected error handling: message shown, fallback behaviour, state preserved]

**Scenario 3 — Edge case:** [one-line description of the boundary or non-obvious condition]
- **Given** [boundary or unusual precondition — e.g. empty state, max length, concurrent access]
- **When** [action performed in this boundary context]
- **Then** [expected boundary behaviour]

### INVEST checklist
- [ ] **Independent** — can be developed without blocking or being blocked by other stories
- [ ] **Negotiable** — implementation details are left open (what, not how)
- [ ] **Valuable** — delivers clear value to a specific user
- [ ] **Estimable** — team has enough context to size it
- [ ] **Small** — completable within one sprint (≤8 story points)
- [ ] **Testable** — conditions of success are objectively verifiable

### Story points: [1 | 2 | 3 | 5 | 8 | 13]
*Justification: [one sentence explaining the sizing decision]*

### Priority: [Must Have | Should Have | Could Have | Won't Have]
*Rationale: [one sentence explaining priority decision]*
