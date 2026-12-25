"use strict";

const DEFAULT_URL =
  "https://lordsmobile.igg.com/project/game_tool/ajax.php?action=get_migration_scroll&lang=ja";

function jsonError(statusCode, msg) {
  return {
    statusCode,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    body: JSON.stringify({ code: statusCode, data: [], msg }),
  };
}

function integer(value, min, max) {
  if (typeof value === "string" && /^\d+$/.test(value)) value = Number(value);
  return Number.isSafeInteger(value) && value >= min && value <= max ? value : null;
}

async function proxyMigration(body, url = DEFAULT_URL, signal) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return jsonError(400, "Invalid request");
  const { num = 90, status = 0, order = 1 } = body;
  const fields = {
    power: integer(body.power, 1, Number.MAX_SAFE_INTEGER),
    num: integer(num, 1, 90),
    status: integer(status, 0, 4),
    order: integer(order, 1, 2),
  };
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === null) return jsonError(400, `Invalid ${key}`);
    form.append(key, String(value));
  }

  const timeout = AbortSignal.timeout(15000);
  try {
    const upstream = await fetch(url, {
      method: "POST",
      body: form,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      headers: { Accept: "application/json, text/plain, */*" },
    });
    const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
    const retryAfter = upstream.headers.get("retry-after");
    if (retryAfter) headers["retry-after"] = retryAfter;
    return { statusCode: upstream.status, headers, body: await upstream.text() };
  } catch {
    return timeout.aborted ? jsonError(504, "Migration API timed out") : jsonError(502, "Migration API unavailable");
  }
}

module.exports = { proxyMigration, jsonError };
