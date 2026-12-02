import { readFileSync } from "node:fs";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, "..", "public", "data", "stats.json");

function loadDotEnv() {
  try {
    const raw = readFileSync(join(__dirname, "..", ".env"), "utf8");
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const value = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    /* optional .env */
  }
}

loadDotEnv();

function env(name) {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing environment variable: ${name}`);
  return v;
}

function normalizeInstance(raw) {
  const trimmed = raw.trim();
  try {
    if (trimmed.startsWith("http")) {
      const host = new URL(trimmed).hostname;
      const [subdomain] = host.split(".");
      if (subdomain) return subdomain;
    }
  } catch {
    /* use raw below */
  }
  return trimmed.replace(/\.service-now\.com$/i, "");
}

function sevenDaysAgoSnFormat() {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} 00:00:00`;
}

/** Resolved (6) and Closed (7) with resolved_at in the rolling 7-day window. */
function resolvedLast7DaysQuery() {
  const since = sevenDaysAgoSnFormat();
  return `resolved_at>=${since}^stateIN6,7`;
}

async function snCount(instance, authHeader, table, query) {
  const params = new URLSearchParams({
    sysparm_query: query,
    sysparm_limit: "1",
  });
  const url = `https://${instance}.service-now.com/api/now/table/${table}?${params}`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      Authorization: authHeader,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ServiceNow ${table} count failed (${res.status}): ${text.slice(0, 300)}`);
  }
  const headerTotal = res.headers.get("X-Total-Count");
  if (headerTotal != null && headerTotal !== "") return Number(headerTotal);
  const body = await res.json();
  return Number(body?.result?.stats?.count ?? body?.result?.length ?? 0);
}

async function main() {
  const instance = normalizeInstance(env("SN_INSTANCE"));
  const username = env("SN_USERNAME");
  const password = env("SN_PASSWORD");
  const token = Buffer.from(`${username}:${password}`, "utf8").toString("base64");
  const authHeader = `Basic ${token}`;

  const resolvedLast7Days = await snCount(
    instance,
    authHeader,
    "incident",
    resolvedLast7DaysQuery(),
  );

  const payload = {
    source: "servicenow",
    instance,
    fetchedAt: new Date().toISOString(),
    windowDays: 7,
    resolvedLast7Days,
  };

  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`resolvedLast7Days=${resolvedLast7Days}`);
  console.log(`Wrote ${outPath}`);
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});