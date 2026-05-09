---
description: Run the test suite and summarise failures. Do not fix — only report.
---

# /ui-test

1. Run `npm test -- --run` (or `npm run test` if the former is not available).
2. Capture all test output.
3. Output a structured report:
   - **Status:** PASS or FAIL
   - **Total tests:** X passed, Y failed, Z skipped
   - **Failures:** for each failed test — test name, file path, failure message, expected vs received
4. Do not fix any test. Do not modify any files.
