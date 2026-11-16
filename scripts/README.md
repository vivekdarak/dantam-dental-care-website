# Daily review report

Run from `/app` in the deployed container:

```sh
npm run reports:daily-review
```

The command reads `DATABASE_URL` and `NEXT_PUBLIC_N8N_BASE_URL` from the runtime environment. Local `.env` and `.env.local` files are also supported; runtime environment variables take precedence. Ensure both variables are available at runtime in Coolify, even if the n8n URL is already configured as a build argument.

It POSTs JSON to `${NEXT_PUBLIC_N8N_BASE_URL}/webhook/dantam-daily-reivew-report`. Activate the n8n production webhook before scheduling. The payload contains `source`, `reportDate`, `timezone`, `generatedAt`, `successfulSubmissions`, and `branches`. Each branch contains `branchSlug`, `branchName`, `successfulSubmissions`, and `patientNames`. Repeated successful requests retain repeated names. Current branches with no submissions are included with zero and an empty array. Historical branches with successful submissions are retained.

Only saved `review_requests` records with HTTP status 200–299 are counted, using their `created_at` timestamp from midnight in Asia/Kolkata through command start. At 9:30 PM this is a day-to-date report; later submissions are excluded. The report uses IST regardless of the container timezone or `INTERNAL_REVIEW_TIMEZONE`.

Configure the Coolify scheduled task to run the command in `/app` at 9:30 PM IST. If the scheduler uses UTC, the equivalent cron expression is `0 16 * * *`. If it uses Asia/Kolkata, use `30 21 * * *`. Select the expression matching the scheduler's configured timezone.

Manual runs send another report for the current IST date. Zero-count reports are sent too. Database errors, network errors, timeouts, and non-2xx webhook responses result in a nonzero exit code. There are no automatic retries; check n8n before rerunning after uncertain delivery. Success logs include date and total only, without patient names.

