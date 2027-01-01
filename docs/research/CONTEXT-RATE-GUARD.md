# Context.dev retrieval resilience (2027-01-01)

Engineering guardrail, not a forecast experiment. The production app and forecasting/event-matching champions remain unchanged.

- Background CLI search may retry an HTTP 429 only once, after a valid Retry-After (seconds or HTTP date) plus 100–249 ms jitter. The total sleep cannot exceed five seconds; missing, invalid, long or explicitly non-retryable delays stop without an automatic retry.
- Interactive callers retain the immediate failure behavior; the helper provides a structured 429 status and retryAt when available. No changes to Convex or public UI; propagating the retry time to the UI remains a separate integration task.
- CLI retains its two-theme fan-out and reports recovered and deferred themes separately. The cap is per process, not a distributed organization-wide limiter. Coordinate other API users and keep below the verified normal account cap; do not enable paid burst mode to mask contention.
- No retries for authentication, payment, timeouts or other HTTP errors. Preserve incomplete evidence coverage; do not interpret a failed request as absence of evidence.

Validation: 6 new mock tests cover one successful retry, no interactive wait, HTTP-date delay, missing/invalid/long/stop delays, repeated 429, and 401. 54/54 repository tests and the Vite build passed. No live provider calls were made to measure recovery, so no real-world improvement or 5% forecast gain is claimed.

Reference: https://docs.context.dev/optimization/rate-limits
