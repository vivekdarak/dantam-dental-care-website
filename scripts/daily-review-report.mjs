import { pathToFileURL } from "node:url";
import pg from "pg";
import { locations } from "../lib/locations.ts";

const TIMEZONE = "Asia/Kolkata";
const WEBHOOK_PATH = "/webhook/dantam-daily-reivew-report";

export function reportWindow(now = new Date()) {
  const reportDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

  return {
    reportDate,
    start: new Date(`${reportDate}T00:00:00+05:30`),
    end: now,
  };
}

export async function collectReport(query, now = new Date()) {
  const { reportDate, start, end } = reportWindow(now);
  const result = await query(
    `SELECT branch_slug, branch_name, patient_name
     FROM review_requests
     WHERE n8n_status_code >= 200 AND n8n_status_code < 300
       AND created_at >= $1::timestamptz
       AND created_at <= $2::timestamptz
     ORDER BY created_at ASC, id ASC`,
    [start.toISOString(), end.toISOString()],
  );

  const branches = new Map(locations.map((branch) => [branch.slug, {
    branchSlug: branch.slug,
    branchName: `${branch.name} - ${branch.area}`,
    successfulSubmissions: 0,
    patientNames: [],
  }]));

  for (const row of result.rows) {
    // Retain historical branches even if they are removed from the website.
    if (!branches.has(row.branch_slug)) {
      branches.set(row.branch_slug, {
        branchSlug: row.branch_slug,
        branchName: row.branch_name,
        successfulSubmissions: 0,
        patientNames: [],
      });
    }
    const branch = branches.get(row.branch_slug);
    branch.successfulSubmissions += 1;
    branch.patientNames.push(row.patient_name);
  }

  const istTime = new Date(end.getTime() + 330 * 60_000)
    .toISOString().replace("Z", "+05:30");

  return {
    source: "dantam-daily-review-report",
    reportDate,
    timezone: TIMEZONE,
    generatedAt: istTime,
    successfulSubmissions: result.rows.length,
    branches: [...branches.values()],
  };
}

export async function deliverReport(report, webhookUrl, fetchImpl = fetch) {
  const response = await fetchImpl(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(report),
    signal: AbortSignal.timeout(30_000),
    redirect: "error",
  });
  // Do not print response bodies, which may echo patient information.
  if (response.body) await response.body.cancel();
  if (!response.ok) {
    throw new Error(`Report webhook returned HTTP ${response.status}.`);
  }
}

export async function main() {
  const connectionString = process.env.DATABASE_URL;
  const baseUrl = process.env.NEXT_PUBLIC_N8N_BASE_URL?.replace(/\/+$/, "");
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");
  if (!baseUrl) throw new Error("NEXT_PUBLIC_N8N_BASE_URL is not configured.");
  const webhookUrl = new URL(`${baseUrl}${WEBHOOK_PATH}`);
  if (!["https:", "http:"].includes(webhookUrl.protocol)) {
    throw new Error("The n8n base URL must use HTTP or HTTPS.");
  }

  const pool = new pg.Pool({
    connectionString,
    ssl: connectionString.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
    connectionTimeoutMillis: 10_000,
    statement_timeout: 30_000,
  });

  try {
    const report = await collectReport(pool.query.bind(pool));
    await deliverReport(report, webhookUrl);
    console.log(`Daily review report sent: ${report.reportDate} (${TIMEZONE}), ${report.successfulSubmissions} successful submissions.`);
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    // Database/network errors can contain credentials or patient data.
    console.error("Daily review report failed. Check database connectivity, n8n availability, and environment configuration. Delivery may be uncertain after a network timeout; check n8n before rerunning.");
    process.exitCode = 1;
  });
}
