---
description: Run the Vite build (or dev build check) and report any TypeScript compilation or lint errors. Do not fix — only report.
---

# /ui-build

1. Run `npm run build` (or `npx tsc --noEmit` if a build script is not available).
2. Capture all output — TypeScript errors, lint warnings, and build failures.
3. Output a structured report:
   - **Status:** PASS or FAIL
   - **TypeScript errors:** list each error with file path, line number, and message
   - **Lint errors:** list each error with file path and rule violated
   - **Build warnings:** list any non-blocking warnings
4. Do not fix any errors. Do not modify any files.
