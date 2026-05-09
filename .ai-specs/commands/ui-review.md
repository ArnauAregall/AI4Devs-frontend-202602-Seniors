---
description: Explore the repo structure and summarise all conventions a new feature must follow.
---

# /ui-review

1. Read `package.json`. List all direct dependencies relevant to UI, routing, state management, and testing.
2. List the source directory tree (two levels deep) to identify where pages, components, and API code live.
3. Find the router config file (search for files importing from react-router, tanstack-router, or equivalent). Read it and note how routes are declared.
4. Find an existing feature page or list view (search for a representative domain noun in file names and route declarations). Read its entry file and map its full import tree one level deep.
5. Find the API client or fetch utility used by that page. Read it and note the base URL, headers, and error handling pattern.
6. Identify the CSS/styling approach from the existing page imports (Tailwind, CSS Modules, styled-components, plain CSS, etc.).
7. Output a structured summary — derived entirely from what you read, no inference:
   - **Source layout** — the real directories where new pages, components, and API files must go
   - **Routing pattern** — the exact pattern to register a new parameterised route (e.g. `/:resource/:id`)
   - **API client pattern** — the exact pattern to write a fetch function (e.g. `getResource(id)`, `updateResource(id, payload)`)
   - **Styling approach** — what to use for the new feature
   - **Libraries available** — any interaction, state management, or notification libraries already in `package.json`
   - **Patterns to reuse** — specific structural or naming patterns from the existing feature
